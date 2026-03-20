-- ============================================================
-- V1: Initial Schema — AgriLive Marketplace
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) NOT NULL UNIQUE,
    phone         VARCHAR(20)  NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name     VARCHAR(150) NOT NULL,
    role          VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN','FARMER','BUYER')),
    profile_image VARCHAR(500),
    state         VARCHAR(100),
    district      VARCHAR(100),
    village       VARCHAR(150),
    pincode       VARCHAR(10),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    is_verified   BOOLEAN NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email   ON users(email);
CREATE INDEX idx_users_phone   ON users(phone);
CREATE INDEX idx_users_role    ON users(role);
CREATE INDEX idx_users_state   ON users(state);

-- ============================================================
-- OTP VERIFICATIONS
-- ============================================================
CREATE TABLE otp_verifications (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email       VARCHAR(255) NOT NULL,
    otp_code    VARCHAR(10)  NOT NULL,
    purpose     VARCHAR(50)  NOT NULL CHECK (purpose IN ('EMAIL_VERIFY','PASSWORD_RESET')),
    expires_at  TIMESTAMP    NOT NULL,
    is_used     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_otp_email ON otp_verifications(email, purpose);

-- ============================================================
-- REFRESH TOKENS
-- ============================================================
CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token       VARCHAR(500) NOT NULL UNIQUE,
    expires_at  TIMESTAMP    NOT NULL,
    revoked     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_token ON refresh_tokens(token);

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE categories (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(100) NOT NULL UNIQUE,
    slug        VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    icon_url    VARCHAR(500),
    parent_id   UUID         REFERENCES categories(id),
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_category_parent ON categories(parent_id);
CREATE INDEX idx_category_slug   ON categories(slug);

-- ============================================================
-- LISTINGS
-- ============================================================
CREATE TABLE listings (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id       UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id     UUID            NOT NULL REFERENCES categories(id),
    title           VARCHAR(300)    NOT NULL,
    description     TEXT,
    price           NUMERIC(12,2)   NOT NULL,
    min_price       NUMERIC(12,2),
    unit            VARCHAR(50)     NOT NULL DEFAULT 'per_head',
    quantity        INTEGER         NOT NULL DEFAULT 1,
    breed           VARCHAR(150),
    age_months      INTEGER,
    weight_kg       NUMERIC(8,2),
    gender          VARCHAR(20)     CHECK (gender IN ('MALE','FEMALE','MIXED','NA')),
    state           VARCHAR(100),
    district        VARCHAR(100),
    village         VARCHAR(150),
    pincode         VARCHAR(10),
    status          VARCHAR(30)     NOT NULL DEFAULT 'PENDING_REVIEW'
                        CHECK (status IN ('PENDING_REVIEW','ACTIVE','SOLD','REJECTED','EXPIRED')),
    rejection_reason TEXT,
    is_negotiable   BOOLEAN         NOT NULL DEFAULT TRUE,
    views_count     INTEGER         NOT NULL DEFAULT 0,
    inquiry_count   INTEGER         NOT NULL DEFAULT 0,
    expires_at      TIMESTAMP,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_listing_farmer    ON listings(farmer_id);
CREATE INDEX idx_listing_category  ON listings(category_id);
CREATE INDEX idx_listing_status    ON listings(status);
CREATE INDEX idx_listing_state     ON listings(state);
CREATE INDEX idx_listing_district  ON listings(district);
CREATE INDEX idx_listing_price     ON listings(price);
CREATE INDEX idx_listing_created   ON listings(created_at DESC);
CREATE INDEX idx_listing_trgm      ON listings USING gin(title gin_trgm_ops);

-- ============================================================
-- LISTING IMAGES
-- ============================================================
CREATE TABLE listing_images (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id  UUID         NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    image_url   VARCHAR(500) NOT NULL,
    is_primary  BOOLEAN      NOT NULL DEFAULT FALSE,
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_listing_images_listing ON listing_images(listing_id);

-- ============================================================
-- INQUIRIES (Price Negotiation)
-- ============================================================
CREATE TABLE inquiries (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id      UUID            NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id        UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farmer_id       UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    offered_price   NUMERIC(12,2),
    quantity        INTEGER         NOT NULL DEFAULT 1,
    message         TEXT,
    status          VARCHAR(30)     NOT NULL DEFAULT 'PENDING'
                        CHECK (status IN ('PENDING','RESPONDED','NEGOTIATING','ACCEPTED','REJECTED','CLOSED')),
    counter_price   NUMERIC(12,2),
    counter_message TEXT,
    final_price     NUMERIC(12,2),
    resolved_at     TIMESTAMP,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_inquiry_listing ON inquiries(listing_id);
CREATE INDEX idx_inquiry_buyer   ON inquiries(buyer_id);
CREATE INDEX idx_inquiry_farmer  ON inquiries(farmer_id);
CREATE INDEX idx_inquiry_status  ON inquiries(status);

-- ============================================================
-- MESSAGES (Chat per Inquiry)
-- ============================================================
CREATE TABLE messages (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inquiry_id  UUID         NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
    sender_id   UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content     TEXT         NOT NULL,
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_inquiry ON messages(inquiry_id);
CREATE INDEX idx_messages_sender  ON messages(sender_id);
CREATE INDEX idx_messages_read    ON messages(inquiry_id, is_read);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type        VARCHAR(60)  NOT NULL,
    title       VARCHAR(200) NOT NULL,
    body        TEXT         NOT NULL,
    reference_id UUID,
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user    ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE reviews (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id  UUID         NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    reviewer_id UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    farmer_id   UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating      SMALLINT     NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    is_visible  BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW(),
    UNIQUE (listing_id, reviewer_id)
);

CREATE INDEX idx_reviews_farmer  ON reviews(farmer_id);
CREATE INDEX idx_reviews_listing ON reviews(listing_id);

-- ============================================================
-- WISHLISTS
-- ============================================================
CREATE TABLE wishlists (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id  UUID      NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, listing_id)
);

CREATE INDEX idx_wishlist_user ON wishlists(user_id);

-- ============================================================
-- AUDIT LOG
-- ============================================================
CREATE TABLE audit_logs (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id    UUID         REFERENCES users(id),
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id   UUID,
    details     TEXT,
    ip_address  VARCHAR(50),
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_actor  ON audit_logs(actor_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
