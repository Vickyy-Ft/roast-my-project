from mangum import Mangum
from asgiref.wsgi import WsgiToAsgi
from main import app

# Convert Flask (WSGI) to ASGI for Mangum
asgi_app = WsgiToAsgi(app)

# Lambda handler - lifespan="off" skips ASGI lifespan protocol (fixes startup errors)
handler = Mangum(asgi_app, lifespan="off")
