import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    from main import app
    print("IMPORTS_OK")
except Exception as e:
    import traceback
    traceback.print_exc()
