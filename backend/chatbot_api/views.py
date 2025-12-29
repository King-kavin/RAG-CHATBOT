from rest_framework.decorators import api_view
from rest_framework.response import Response
from .utils.rag_pipeline import RAGPipeline

rag_pipeline = RAGPipeline()

@api_view(['POST'])
def chat(request):
    user_input = request.data.get('message', '')
    reply = rag_pipeline.generate_response(user_input)
    print(user_input)
    print(reply)
    return Response({'reply': reply})
    
