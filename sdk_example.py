from event_sdk import ApiClient, Configuration
from event_sdk.api.events_api import EventsApi

with ApiClient(Configuration(host="http://localhost:8000")) as client:
    print(EventsApi(client).get_events())
