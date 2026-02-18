from cassandra.cluster import Cluster
from cassandra.auth import PlainTextAuthProvider
import os

def get_session():
    """
    Connects to the Cassandra local instance and returns a session.
    Assumes Cassandra is running on localhost:9042.
    """
    try:
        cluster = Cluster(['127.0.0.1'], port=9042)
        session = cluster.connect()
        
        # Create keyspace if not exists (safety check, though schema.cql handles this)
        session.execute("""
            CREATE KEYSPACE IF NOT EXISTS hotel_booking
            WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1}
        """)
        
        session.set_keyspace('hotel_booking')
        return session
    except Exception as e:
        print(f"Error connecting to Cassandra: {e}")
        return None
