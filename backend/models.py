from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.ext.declarative import declarative_base
import datetime

Base = declarative_base()

# =========================
# PRODUCT
# =========================
class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    batch = Column(String)
    origin = Column(String)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

# =========================
# SHIPMENT
# =========================
class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True)
    product_id = Column(String)
    source = Column(String)
    destination = Column(String)
    status = Column(String)

# =========================
# TRACKING LOG
# =========================
class TrackingLog(Base):
    __tablename__ = "tracking_logs"

    id = Column(Integer, primary_key=True)
    product_id = Column(String, index=True)
    role = Column(String)
    handler = Column(String)
    location = Column(String)
    status = Column(String)
    tx_hash = Column(String)   # 🔐 ADD THIS
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

# =========================
# USER (LOGIN SYSTEM)
# =========================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, nullable=False)
