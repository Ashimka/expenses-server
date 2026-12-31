CREATE TABLE users(
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  refresh_version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE expenses (
  id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id),
  amount NUMERIC(12,2) NOT NULL,
  currency CHAR(3) NOT NULL,
  category TEXT NOT NULL,
  note TEXT,
  expense_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  server_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted BOOLEAN NOT NULL DEFAULT false,
  local_rev INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (id, local_rev)
);

CREATE UNIQUE INDEX expenses_id_latest ON expenses (id) WHERE deleted = false;

ALTER TABLE expenses ADD CONSTRAINT expenses_category_check CHECK (category IN ('purchase','transport','other') OR category LIKE 'custom:%');

ALTER TABLE expenses ADD CONSTRAINT expenses_currency_check CHECK (char_length(currency) = 3);

CREATE INDEX expenses_user_date ON expenses (user_id, expense_date DESC);

CREATE INDEX expenses_user_server_updated ON expenses (user_id, server_updated_at ASC);
