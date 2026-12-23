-- MySQL 8.0.16+ (enforced CHECK constraints). Start with an empty schema.
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin NOT NULL,
    CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE work_eligibility (
    user_id BIGINT PRIMARY KEY,
    declared BIT NOT NULL,
    citizen BIT NOT NULL,
    visa ENUM('NONE','STUDENT_VISA','TEMPORARY_GRADUATE_VISA','VISITOR','EMPLOYER_NOMINATION_SCHEME') NOT NULL,
    id_card_number VARCHAR(80),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE user_profile (
    user_id BIGINT PRIMARY KEY,
    name VARCHAR(255),
    phone VARCHAR(255),
    age INT CHECK (age BETWEEN 18 AND 100),
    gender ENUM('MALE','FEMALE','NOT_DISCLOSE'),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE account (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    bsb VARCHAR(6),
    account_number VARCHAR(32),
    balance DECIMAL(12,2) NOT NULL DEFAULT 0,
    UNIQUE (bsb, account_number),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE job (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employer_id BIGINT NOT NULL,
    employee_id BIGINT,
    title VARCHAR(120) NOT NULL,
    pay DECIMAL(12,2) NOT NULL CHECK (pay > 0),
    location VARCHAR(255) NOT NULL,
    starts_at DATETIME(6) NOT NULL,
    expires_at DATETIME(6) NOT NULL,
    description VARCHAR(4000) NOT NULL,
    status ENUM('TO_POST','POSTING','EXPIRED','IN_PROGRESS','DELAYED','COMPLETED') NOT NULL,
    FOREIGN KEY (employer_id) REFERENCES users(id),
    FOREIGN KEY (employee_id) REFERENCES users(id),
    CHECK (employer_id <> employee_id),
    CHECK (expires_at <= starts_at),
    CHECK ((employee_id IS NULL AND status IN ('TO_POST','POSTING','EXPIRED')) OR
           (employee_id IS NOT NULL AND status IN ('IN_PROGRESS','DELAYED','COMPLETED')))
);

CREATE TABLE job_image (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT NOT NULL,
    image LONGBLOB NOT NULL,
    FOREIGN KEY (job_id) REFERENCES job(id) ON DELETE CASCADE
);

CREATE TABLE job_comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    reply_to_user_id BIGINT,
    content VARCHAR(255) NOT NULL,
    FOREIGN KEY (job_id) REFERENCES job(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id),
    FOREIGN KEY (reply_to_user_id) REFERENCES users(id),
    INDEX idx_job_participant (job_id, author_id),
    INDEX idx_job_discussion (job_id, id)
);

CREATE TABLE outcome (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT NOT NULL UNIQUE,
    description VARCHAR(255),
    status ENUM('TO_POST','POSTING','TAKEN','IN_PROGRESS','VERIFYING','COMPLETED') NOT NULL,
    FOREIGN KEY (job_id) REFERENCES job(id)
);

CREATE TABLE product_image (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    outcome_id BIGINT NOT NULL,
    image_url VARCHAR(2048) NOT NULL,
    FOREIGN KEY (outcome_id) REFERENCES outcome(id) ON DELETE CASCADE
);

CREATE TABLE payment (
    transaction_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT NOT NULL,
    payer_id BIGINT NOT NULL,
    payee_id BIGINT NOT NULL,
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    status ENUM('UNPAID','SUCCESSFULLY_PAID','ABNORMAL') NOT NULL,
    CHECK (payer_id <> payee_id),
    FOREIGN KEY (payer_id) REFERENCES account(id),
    FOREIGN KEY (payee_id) REFERENCES account(id),
    FOREIGN KEY (job_id) REFERENCES job(id)
);
