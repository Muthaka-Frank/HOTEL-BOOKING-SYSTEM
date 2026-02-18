from cassandra.cluster import Cluster
import os

def init_db():
    try:
        cluster = Cluster(['127.0.0.1'], port=9042)
        session = cluster.connect()
        
        # Read schema.cql
        schema_path = os.path.join(os.path.dirname(__file__), '..', 'Database', 'schema.cql')
        with open(schema_path, 'r') as f:
            cql_content = f.read()
            
        # Split by semicolon and execute each statement
        statements = cql_content.split(';')
        for statement in statements:
            if statement.strip():
                print(f"Executing: {statement.strip()[:50]}...")
                session.execute(statement.strip())
                
        print("Database initialized successfully!")
    except Exception as e:
        print(f"Error initializing database: {e}")

if __name__ == '__main__':
    init_db()
