from sqlalchemy import DateTime, Uuid, column, table

# `payments` imports packages and coaching packs, so they cannot import its model back. They
# read only these columns, and never write them
payment_rows = table(
    "payments",
    column("id", Uuid()),
    column("package_id", Uuid()),
    column("created_at", DateTime(timezone=True)),
    column("cancelled_at", DateTime(timezone=True)),
    schema="billing",
)
