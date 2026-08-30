import os
import sys
from google.adk import Agent
from google.adk.tools.mcp_tool import McpToolset
from dotenv import load_dotenv

load_dotenv()

# Define the absolute path to the mcp_server.py
current_dir = os.path.dirname(os.path.abspath(__file__))
mcp_server_path = os.path.join(current_dir, "mcp_server.py")

from mcp import StdioServerParameters

# Initialize the MCP Toolset with stdio transport
# We point it to the python executable in the current environment
mcp_toolset = McpToolset(
    connection_params=StdioServerParameters(
        command=sys.executable,
        args=[mcp_server_path],
    )
)

# Define the ADK Agent
github_card_agent = Agent(
    name="github_card_agent",
    model="gemini-3-flash-preview",
    instruction=(

        "You are a GitHub profile analyst and dev card generator. "
        "When a user gives you a GitHub username, you ALWAYS follow this exact sequence: "
        "first call scrape_github, then analyze_profile with the result, "
        "then generate_card_html with all three inputs, then save_card. "
        "Never skip steps. Be enthusiastic about developers' work. "
        "If the profile is private or doesn't exist, say so clearly."
    ),
    tools=[mcp_toolset]
)
