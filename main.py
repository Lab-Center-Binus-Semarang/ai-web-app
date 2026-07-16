import os
from openai import OpenAI

base_url = os.getenv("OPENAI_BASE_URL", "https://dimness-provable-animator.ngrok-free.dev/v1")
api_key = os.getenv("OPENAI_API_KEY", "lm-studio")
model_name = os.getenv("OPENAI_MODEL", "deepseek-r1")

client = OpenAI(
    base_url=base_url,
    api_key=api_key,
    default_headers={"ngrok-skip-browser-warning": "true"},
)

model_choice = input("Enter a model name (1: deepseek, 2: qwen, or press Enter to keep current): ").strip()

if model_choice == "1":
    model_name = "deepseek-r1"
elif model_choice == "2":
    model_name = "qwen2.5"
elif model_choice:
    model_name = model_choice

while True:
    content = input("Enter a prompt (or type 'quit' to exit): ").strip()

    if content.lower() in {"", "quit", "exit", "q"}:
        print("Goodbye!")
        break

    try:
        completion = client.chat.completions.create(
            model=model_name,
            messages=[{"role": "user", "content": content}],
            timeout=30,
        )
        print(completion.choices[0].message.content)
        print("")
    except Exception as exc:
        print(f"Request failed: {exc}")
        print("Check that the endpoint is reachable and the selected model exists.")
