const apiKey = "sk_da6536f5757f833480213515a79b3a41f90aa58a631c8e1b";

async function listVoices() {
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": apiKey }
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Error:", error);
  }
}

listVoices();
