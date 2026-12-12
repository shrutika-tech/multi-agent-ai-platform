export const WELCOME = {
  greetings: {
    always: [
      "What are we building today, {name}?",
      "Hey {name}, what's on your mind?",
      "Back at it, {name}.",
      "Got a problem? Let's break it down, {name}.",
      "Ready when you are, {name}.",
      "Let's make something, {name}.",
      "{name}, what should we figure out?",
      "Welcome back, {name}."
    ],
    lateNight: ["Night owl, {name}?", "Burning the midnight oil, {name}?", "Still up, {name}? Let's make it count."],
    earlyMorning: ["Early start, {name}. Let's use it well.", "Fresh morning, fresh ideas, {name}.", "Coffee ready, {name}? Let's go."],
    afternoonSlump: ["Need a second brain this afternoon, {name}?", "Midday reset, {name}. What's next?"]
  },
  weekdays: {
    Monday: "New week, {name}. Where do we start?",
    Wednesday: "Halfway there, {name}. What's the plan?",
    Friday: "Friday, {name}. What are we finishing?",
    Weekend: "Weekend project, {name}?"
  },
  Auto: { lines: ["Tell me what you need and I’ll find the right way to help.", "What would you like to get done today?", "Bring me a question, a project, or a half-formed idea.", "Let’s turn your next idea into something useful.", "What can the right team of agents help you make?"], prompts: [] },
  Chat: { lines: ["Ask me anything.", "What’s on your mind?", "Let’s think it through together.", "Bring a question or an idea.", "Ready when you are—what shall we explore?"], prompts: ["Explain the difference between SQL and NoSQL with a simple example", "Write a polite email asking my professor for a one-week extension", "Help me plan a weekly study timetable"] },
  Coding: { lines: ["What are we building?", "Tell me what you want your code to do.", "Let’s make your next idea runnable.", "Have a bug or a blank editor? Start here.", "What should we build, fix, or understand?"], prompts: ["Build a to-do list app with HTML, CSS and JavaScript", "Build an EMI calculator with loan amount, rate and years", "Build a stopwatch with start, stop and reset"] },
  PDF: { lines: ["What should the document cover?", "Let’s shape your ideas into a clear document.", "What would you like to read, share, or study?", "Tell me the audience and purpose for your document.", "Ready to make a useful document? What’s the topic?"], prompts: ["Create a one-page study guide on REST APIs with key terms and an example", "Make a weekly study timetable for a final-year engineering student", "Write a one-page summary of how Docker works"] },
  PPT: { lines: ["Tell me the topic and I’ll build the slides.", "What story should your presentation tell?", "Who is the audience, and what should they remember?", "Let’s turn your topic into a compelling deck.", "What would make this presentation useful to your audience?"], prompts: ["Create a 5-slide presentation on how Docker works, for beginners", "Make a 6-slide deck on the pros and cons of electric vehicles in India", "Create a 6-slide deck on how to prepare for placements"] },
  Vision: { lines: ["Describe the picture in your head.", "What should we bring to life visually?", "Tell me the mood, subject, and style you imagine.", "Let’s make your visual idea real.", "What image would help express your idea?"], prompts: ["A cozy study desk at night with a laptop, a cup of chai and warm lamp light, digital illustration", "A futuristic city skyline at sunset with flying cars, cinematic", "A red fox in a snowy forest, watercolor"] },
  Search: { lines: ["What do you want to find out today?", "What question should I research?", "Let’s look for reliable, current answers.", "What topic could use a little digging?", "Tell me what you want to know, and I’ll find useful sources."], prompts: ["Latest news about ISRO missions", "Top programming languages for jobs in India, with sources", "What's new in the latest React release?"] }
}
