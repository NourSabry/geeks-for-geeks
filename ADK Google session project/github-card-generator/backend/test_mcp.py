import asyncio
import os
from mcp_server import scrape_github, analyze_profile, generate_card_html, save_card
from dotenv import load_dotenv

async def test_end_to_end():
    load_dotenv()
    username = "torvalds"
    
    print(f"--- Step 1: Scraping GitHub for {username} ---")
    github_data = await scrape_github(username)
    if "error" in github_data:
        print(f"Error in scrape_github: {github_data['error']}")
        return

    print("--- Step 2: Analyzing Profile with Gemini ---")
    analysis = await analyze_profile(github_data)
    if "error" in analysis:
        print(f"Error in analyze_profile: {analysis['error']}")
        return
    
    print(f"Theme: {analysis.get('card_theme')}")
    print(f"Vibe: {analysis.get('developer_vibe')}")

    print("--- Step 3: Generating HTML Card ---")
    html = await generate_card_html(username, github_data, analysis)
    
    print("--- Step 4: Saving Card ---")
    url = await save_card(username, html)
    print(f"Card saved at: {url}")

if __name__ == "__main__":
    asyncio.run(test_end_to_end())
