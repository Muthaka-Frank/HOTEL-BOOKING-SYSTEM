from cassandra.cluster import Cluster
import sys
import traceback

print("Attempting to connect to Cassandra at 127.0.0.1:9042...")
try:
    cluster = Cluster(['127.0.0.1'], port=9042)
    session = cluster.connect()
    print("Connection Successful!")
    session.execute("SELECT release_version FROM system.local")
    print("Query Successful!")
    session.shutdown()
except Exception:
    print("Connection Failed:")
    traceback.print_exc()
