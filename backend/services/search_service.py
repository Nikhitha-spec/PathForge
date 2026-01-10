import asyncio
from typing import List, Dict
from duckduckgo_search import DDGS
import re

class SearchService:
    """Service to perform web searches for educational resources"""
    
    def __init__(self):
        self.ddgs = DDGS()

    async def search_resources(self, query: str, max_results: int = 5) -> List[Dict]:
        """Search for educational resources based on a query"""
        try:
            # Run blocking DDGS search in a thread pool
            loop = asyncio.get_event_loop()
            results = await loop.run_in_executor(
                None, 
                lambda: list(self.ddgs.text(query, max_results=max_results))
            )
            
            processed = []
            for r in results:
                processed.append({
                    "title": r.get("title", ""),
                    "url": r.get("href", ""),
                    "description": r.get("body", "")
                })
            return processed
        except Exception as e:
            print(f"Search error for '{query}': {e}")
            return []

    async def search_youtube(self, query: str, max_results: int = 3) -> List[Dict]:
        """Search specifically for YouTube videos"""
        youtube_query = f"{query} site:youtube.com"
        results = await self.search_resources(youtube_query, max_results=max_results)
        
        videos = []
        for r in results:
            if "youtube.com/watch" in r["url"] or "youtu.be/" in r["url"]:
                videos.append(r)
        return videos

    async def search_practice(self, query: str, max_results: int = 3) -> List[Dict]:
        """Search for interactive practice or documentation"""
        practice_query = f"{query} tutorial (freecodecamp OR scrimba OR stackblitz OR documentation)"
        return await self.search_resources(practice_query, max_results=max_results)

search_service = SearchService()
