import asyncio
import perchance

async def generate_text():
    gen = perchance.TextGenerator()
    prompt = "A short story about a talking cat."
    async for chunk in gen.text(prompt):
        print(chunk, end='')

asyncio.run(generate_text())
