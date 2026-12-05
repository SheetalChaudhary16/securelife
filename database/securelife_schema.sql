-- =====================================================================
-- SecureLife — Insurance Policy Management System
-- Database: MySQL 8.x
-- Version: Blueprint v1
-- =====================================================================
-- Notes:
-- 1. All tables use InnoDB (required for foreign keys) and utf8mb4.
-- 2. `base_premium_rate` was added to `plans` (not in the original
--    written blueprint) because the premium calculation engine needs
--    a per-plan starting rate ("₹X per ₹1000 of sum assured") to
--    calculate anything. Confirm/adjust the seeded values later.
-- 3. Only 4 of the 10 plans are seeded as fully "ACTIVE/usable" with
--    coverages and term options wired up (Term Plus, Family Protect,
--    Future Gain, Child Future) — matching the "3-4 functional, rest
--    catalog-only" decision from the blueprint. The rest exist as
--    master data only.
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS policy_transactions;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS nominees;
DROP TABLE IF EXISTS policy_coverages;
DROP TABLE IF EXISTS policies;
DROP TABLE IF EXISTS plan_term_options;
DROP TABLE IF EXISTS plan_coverages;
DROP TABLE IF EXISTS coverages;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- 1. users  — login / who performs actions
-- =====================================================================
CREATE TABLE users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    username        VARCHAR(50)  NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,          -- store a BCrypt hash, never plain text
    role            ENUM('ADMIN','AGENT') NOT NULL DEFAULT 'AGENT',
    status          ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 2. customers
-- =====================================================================
CREATE TABLE customers (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_number VARCHAR(20)  NOT NULL UNIQUE,     -- e.g. CUS10001
    first_name      VARCHAR(50)  NOT NULL,
    last_name       VARCHAR(50)  NOT NULL,
    date_of_birth   DATE NOT NULL,
    gender          ENUM('MALE','FEMALE','OTHER'),
    mobile          VARCHAR(15)  NOT NULL UNIQUE,
    email           VARCHAR(100),
    address         VARCHAR(255),
    city            VARCHAR(50),
    state           VARCHAR(50),
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 3. plans — the insurance products
-- =====================================================================
CREATE TABLE plans (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    plan_code           VARCHAR(20)  NOT NULL UNIQUE,   -- e.g. PL001
    plan_name           VARCHAR(100) NOT NULL,
    plan_type           ENUM('PROTECTION','SAVINGS','RETIREMENT','CHILD','WHOLE_LIFE') NOT NULL,
    description         VARCHAR(255),
    min_entry_age       INT NOT NULL,
    max_entry_age       INT NOT NULL,
    base_premium_rate   DECIMAL(6,2) NOT NULL,          -- ₹ per ₹1000 of sum assured
    status              ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 4. coverages — the master list of benefits/riders
-- =====================================================================
CREATE TABLE coverages (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    coverage_code   VARCHAR(20)  NOT NULL UNIQUE,       -- e.g. CV001
    coverage_name   VARCHAR(100) NOT NULL,
    description     VARCHAR(255),
    status          ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 5. plan_coverages — which coverages a PLAN can offer (many-to-many)
-- =====================================================================
CREATE TABLE plan_coverages (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    plan_id         BIGINT NOT NULL,
    coverage_id     BIGINT NOT NULL,
    mandatory       BOOLEAN NOT NULL DEFAULT FALSE,
    additional_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_plan_coverage (plan_id, coverage_id),
    CONSTRAINT fk_pc_plan     FOREIGN KEY (plan_id)     REFERENCES plans(id)     ON DELETE CASCADE,
    CONSTRAINT fk_pc_coverage FOREIGN KEY (coverage_id) REFERENCES coverages(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 6. plan_term_options — valid PPT/PT combinations per plan
-- =====================================================================
CREATE TABLE plan_term_options (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    plan_id     BIGINT NOT NULL,
    ppt         INT NOT NULL,
    pt          INT NOT NULL,
    UNIQUE KEY uq_plan_ppt_pt (plan_id, ppt, pt),
    CONSTRAINT fk_pto_plan FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 7. policies — the main transactional table
-- =====================================================================
CREATE TABLE policies (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_number       VARCHAR(20) NOT NULL UNIQUE,     -- e.g. POL100001
    customer_id         BIGINT NOT NULL,
    plan_id             BIGINT NOT NULL,
    sum_assured         DECIMAL(12,2) NOT NULL,
    ppt                 INT NOT NULL,
    pt                  INT NOT NULL,
    payment_frequency   ENUM('MONTHLY','QUARTERLY','HALF_YEARLY','YEARLY') NOT NULL,
    premium_amount      DECIMAL(10,2),
    status              ENUM('DRAFT','PENDING_PAYMENT','ACTIVE','LAPSED','SURRENDERED') NOT NULL DEFAULT 'DRAFT',
    start_date          DATE,
    created_by          BIGINT,
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_policy_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_policy_plan     FOREIGN KEY (plan_id)     REFERENCES plans(id),
    CONSTRAINT fk_policy_user     FOREIGN KEY (created_by)  REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 8. policy_coverages — coverages actually CHOSEN for a specific policy
--    (different from plan_coverages, which is just "what's available")
-- =====================================================================
CREATE TABLE policy_coverages (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_id           BIGINT NOT NULL,
    coverage_id         BIGINT NOT NULL,
    coverage_premium    DECIMAL(10,2) NOT NULL DEFAULT 0,
    UNIQUE KEY uq_policy_coverage (policy_id, coverage_id),
    CONSTRAINT fk_polcov_policy   FOREIGN KEY (policy_id)   REFERENCES policies(id)  ON DELETE CASCADE,
    CONSTRAINT fk_polcov_coverage FOREIGN KEY (coverage_id) REFERENCES coverages(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 9. nominees
-- =====================================================================
CREATE TABLE nominees (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_id       BIGINT NOT NULL,
    name            VARCHAR(100) NOT NULL,
    relationship    VARCHAR(30),
    date_of_birth   DATE,
    percentage      DECIMAL(5,2) NOT NULL,   -- validate sum(percentage) = 100 per policy in the service layer
    status          ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT fk_nominee_policy FOREIGN KEY (policy_id) REFERENCES policies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 10. payments
-- =====================================================================
CREATE TABLE payments (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_id               BIGINT NOT NULL,
    transaction_reference   VARCHAR(50) UNIQUE,
    amount_due              DECIMAL(10,2) NOT NULL,
    amount_paid             DECIMAL(10,2) NOT NULL,
    payment_method          ENUM('UPI','CARD','NET_BANKING'),
    status                  ENUM('SUCCESS','PARTIAL','FAILED','PENDING_REVIEW') NOT NULL,
    payment_date            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_policy FOREIGN KEY (policy_id) REFERENCES policies(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =====================================================================
-- 11. policy_transactions — audit trail
-- =====================================================================
CREATE TABLE policy_transactions (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    policy_id           BIGINT NOT NULL,
    transaction_type    VARCHAR(50) NOT NULL,   -- POLICY_CREATED, NOMINEE_UPDATED, PREMIUM_PAYMENT, CONTACT_UPDATED...
    description         VARCHAR(255),
    old_value           VARCHAR(255),
    new_value           VARCHAR(255),
    performed_by        BIGINT,
    status              VARCHAR(20),
    created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_txn_policy FOREIGN KEY (policy_id)    REFERENCES policies(id) ON DELETE CASCADE,
    CONSTRAINT fk_txn_user   FOREIGN KEY (performed_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Helpful indexes for common lookups
CREATE INDEX idx_policies_customer   ON policies(customer_id);
CREATE INDEX idx_policies_plan       ON policies(plan_id);
CREATE INDEX idx_policies_status     ON policies(status);
CREATE INDEX idx_customers_name      ON customers(first_name, last_name);
CREATE INDEX idx_txn_policy          ON policy_transactions(policy_id);


-- =====================================================================
-- SEED DATA
-- =====================================================================

-- One default agent login: username "agent1", password to be hashed in app
INSERT INTO users (username, password, role, status) VALUES
('admin',  '$2a$10$replaceWithRealBCryptHash', 'ADMIN', 'ACTIVE'),
('agent1', '$2a$10$replaceWithRealBCryptHash', 'AGENT', 'ACTIVE');

-- ---------------------------------------------------------------------
-- 10 Plans (base_premium_rate is ₹ per ₹1000 sum assured — placeholder
-- values, tune later; PROTECTION plans are cheaper, savings/whole life
-- plans cost more per 1000 since they build cash value)
-- ---------------------------------------------------------------------
INSERT INTO plans (plan_code, plan_name, plan_type, description, min_entry_age, max_entry_age, base_premium_rate, status) VALUES
('PL001', 'SecureLife Term Plus',        'PROTECTION', 'Pure life protection',                          18, 60, 5.50, 'ACTIVE'),
('PL002', 'SecureLife Family Protect',   'PROTECTION', 'Family-focused life cover',                      18, 55, 6.00, 'ACTIVE'),
('PL003', 'SecureLife Income Shield',    'PROTECTION', 'Life cover plus income benefit',                 21, 55, 7.20, 'INACTIVE'),
('PL004', 'SecureLife Future Gain',      'SAVINGS',    'Long-term savings plus protection',              18, 50, 9.00, 'ACTIVE'),
('PL005', 'SecureLife Wealth Builder',   'SAVINGS',    'Wealth accumulation plus life cover',            21, 55, 9.50, 'INACTIVE'),
('PL006', 'SecureLife Child Future',     'CHILD',      'Child-focused financial protection',             21, 50, 7.80, 'ACTIVE'),
('PL007', 'SecureLife Retirement Secure','RETIREMENT', 'Long-term retirement planning',                  25, 60, 8.50, 'INACTIVE'),
('PL008', 'SecureLife Guaranteed Income','SAVINGS',    'Guaranteed income-oriented plan',                21, 55, 8.80, 'INACTIVE'),
('PL009', 'SecureLife Flexi Income',     'SAVINGS',    'Flexible income-oriented plan',                  21, 55, 8.60, 'INACTIVE'),
('PL010', 'SecureLife Lifetime Protect', 'WHOLE_LIFE', 'Long-term / lifetime protection',                18, 60, 6.80, 'INACTIVE');

-- ---------------------------------------------------------------------
-- 12 Coverages (master list)
-- ---------------------------------------------------------------------
INSERT INTO coverages (coverage_code, coverage_name, description, status) VALUES
('CV001', 'Base Life Cover',                    'Main life insurance protection',                          'ACTIVE'),
('CV002', 'Accidental Death Benefit',           'Additional benefit for accidental death',                 'ACTIVE'),
('CV003', 'Critical Illness Cover',             'Benefit on diagnosis of specified illnesses',             'ACTIVE'),
('CV004', 'Waiver of Premium Benefit',          'Future premiums can be waived under defined conditions', 'ACTIVE'),
('CV005', 'Accidental Total Permanent Disability','Benefit for qualifying accidental disability',          'ACTIVE'),
('CV006', 'Hospital Cash Benefit',              'Fixed benefit for eligible hospitalization',              'ACTIVE'),
('CV007', 'Income Protection Benefit',          'Provides predefined income benefit',                      'ACTIVE'),
('CV008', 'Family Income Benefit',              'Income support for family after qualifying event',       'ACTIVE'),
('CV009', 'Premium Protection Benefit',         'Protects policy continuation under defined conditions',  'ACTIVE'),
('CV010', 'Terminal Illness Benefit',           'Benefit for qualifying terminal illness',                 'ACTIVE'),
('CV011', 'Return of Premium Benefit',          'Return of eligible premiums under plan conditions',      'ACTIVE'),
('CV012', 'Child Education Benefit',            'Additional benefit aimed at child\'s education',          'ACTIVE');

-- ---------------------------------------------------------------------
-- plan_coverages — wired up fully for the 4 "functional" plans
-- (Term Plus, Family Protect, Future Gain, Child Future).
-- Other plans are left with no rows for now (catalog-only).
-- ---------------------------------------------------------------------

-- PL001 SecureLife Term Plus
INSERT INTO plan_coverages (plan_id, coverage_id, mandatory, additional_cost)
SELECT p.id, c.id, m.mandatory, m.cost FROM plans p, coverages c,
(SELECT 'CV001' code, TRUE mandatory, 0.00 cost
 UNION ALL SELECT 'CV002', FALSE, 300.00
 UNION ALL SELECT 'CV003', FALSE, 1200.00
 UNION ALL SELECT 'CV004', FALSE, 400.00) m
WHERE p.plan_code = 'PL001' AND c.coverage_code = m.code;

-- PL002 SecureLife Family Protect
INSERT INTO plan_coverages (plan_id, coverage_id, mandatory, additional_cost)
SELECT p.id, c.id, m.mandatory, m.cost FROM plans p, coverages c,
(SELECT 'CV001' code, TRUE mandatory, 0.00 cost
 UNION ALL SELECT 'CV002', FALSE, 300.00
 UNION ALL SELECT 'CV003', FALSE, 1200.00
 UNION ALL SELECT 'CV004', FALSE, 400.00
 UNION ALL SELECT 'CV008', FALSE, 900.00) m
WHERE p.plan_code = 'PL002' AND c.coverage_code = m.code;

-- PL004 SecureLife Future Gain
INSERT INTO plan_coverages (plan_id, coverage_id, mandatory, additional_cost)
SELECT p.id, c.id, m.mandatory, m.cost FROM plans p, coverages c,
(SELECT 'CV001' code, TRUE mandatory, 0.00 cost
 UNION ALL SELECT 'CV003', FALSE, 1200.00
 UNION ALL SELECT 'CV004', FALSE, 400.00
 UNION ALL SELECT 'CV011', FALSE, 1500.00) m
WHERE p.plan_code = 'PL004' AND c.coverage_code = m.code;

-- PL006 SecureLife Child Future
INSERT INTO plan_coverages (plan_id, coverage_id, mandatory, additional_cost)
SELECT p.id, c.id, m.mandatory, m.cost FROM plans p, coverages c,
(SELECT 'CV001' code, TRUE mandatory, 0.00 cost
 UNION ALL SELECT 'CV002', FALSE, 300.00
 UNION ALL SELECT 'CV003', FALSE, 1200.00
 UNION ALL SELECT 'CV004', FALSE, 400.00
 UNION ALL SELECT 'CV008', FALSE, 900.00
 UNION ALL SELECT 'CV012', FALSE, 1100.00) m
WHERE p.plan_code = 'PL006' AND c.coverage_code = m.code;

-- ---------------------------------------------------------------------
-- plan_term_options — PPT/PT combinations for the 4 functional plans
-- ---------------------------------------------------------------------

-- PL001 Term Plus
INSERT INTO plan_term_options (plan_id, ppt, pt)
SELECT p.id, t.ppt, t.pt FROM plans p,
(SELECT 5 ppt, 10 pt UNION ALL SELECT 5,15
 UNION ALL SELECT 10,15 UNION ALL SELECT 10,20
 UNION ALL SELECT 15,20 UNION ALL SELECT 15,25
 UNION ALL SELECT 20,25 UNION ALL SELECT 20,30) t
WHERE p.plan_code = 'PL001';

-- PL002 Family Protect (reuses same pattern as Term Plus for now)
INSERT INTO plan_term_options (plan_id, ppt, pt)
SELECT p.id, t.ppt, t.pt FROM plans p,
(SELECT 5 ppt, 10 pt UNION ALL SELECT 10,15
 UNION ALL SELECT 10,20 UNION ALL SELECT 15,20) t
WHERE p.plan_code = 'PL002';

-- PL004 Future Gain
INSERT INTO plan_term_options (plan_id, ppt, pt)
SELECT p.id, t.ppt, t.pt FROM plans p,
(SELECT 5 ppt, 10 pt UNION ALL SELECT 5,15
 UNION ALL SELECT 7,12 UNION ALL SELECT 7,15
 UNION ALL SELECT 10,15 UNION ALL SELECT 10,20 UNION ALL SELECT 10,25
 UNION ALL SELECT 12,20 UNION ALL SELECT 12,25) t
WHERE p.plan_code = 'PL004';

-- PL006 Child Future
INSERT INTO plan_term_options (plan_id, ppt, pt)
SELECT p.id, t.ppt, t.pt FROM plans p,
(SELECT 10 ppt, 18 pt UNION ALL SELECT 10,21
 UNION ALL SELECT 15,21 UNION ALL SELECT 15,25) t
WHERE p.plan_code = 'PL006';

-- ---------------------------------------------------------------------
-- One sample customer, so the app has something to query on first run
-- ---------------------------------------------------------------------
INSERT INTO customers (customer_number, first_name, last_name, date_of_birth, gender, mobile, email, address, city, state) VALUES
('CUS10001', 'Rahul', 'Sharma', '1995-05-12', 'MALE', '9876543210', 'rahul.sharma@example.com', '221 MG Road', 'Bengaluru', 'Karnataka');
