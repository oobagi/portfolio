export interface Call {
  id: string;
  label: string;
  outcome: string;
  tone: string;
  photo: string;
  audio: string;
  duration: number;
  /** Who's talking, the second they start, and what they say. */
  lines: [from: "agent" | "caller" | "tool", start: number, text: string][];
}

// The demo calls from callnightowl.com, with the same recordings and timings.
export const calls: Call[] = [
  {
    id: "booking",
    label: "Sink leak",
    outcome: "Booked",
    tone: "#30a46c",
    photo: "/projects/demos/call-booking.webp",
    audio: "/projects/demos/call-booking.m4a",
    duration: 122,
    lines: [
      [
        "agent",
        0.81,
        "Thank you for calling Sawmill Plumbing. I'm a virtual receptionist, and this call is recorded. How can I help you today?",
      ],
      ["caller", 7.87, "Hello. I have a leak under my kitchen sink."],
      [
        "agent",
        11.28,
        "We can help with that leak repair. What's the service address, including the city and ZIP code?",
      ],
      ["caller", 17, "I'm at 1845 East 8th Street, Chico, 95973."],
      [
        "agent",
        23.71,
        "I have the address as 1845 East 8th Street, Chico, California, 95973. Is that correct?",
      ],
      ["caller", 31.79, "Yeah."],
      ["agent", 32.91, "What's your full name?"],
      ["caller", 34.7, "I'm Daniel Reyes."],
      ["agent", 36.95, "What callback number should the office use?"],
      ["caller", 40.76, "You can call me back at 530-555-0148."],
      ["agent", 46.13, "What day or time would you prefer for the service call?"],
      ["caller", 49.72, "Whenever's soonest available, I suppose."],
      [
        "agent",
        52.79,
        "I'll look for the first opening. May I have an email address for the appointment, if you'd like to provide one?",
      ],
      ["caller", 59.17, "Yeah, it's just my name and then at gmail dot com."],
      ["tool", 65.5, "Checking the calendar"],
      [
        "agent",
        69.78,
        "The soonest openings are Monday, August 24th at 8:15, 8:30, or 9:00 AM Pacific. Which time would you like?",
      ],
      ["caller", 79.15, "8:15 is fine."],
      [
        "agent",
        82.39,
        "To confirm, I have Monday, August 24th at 8:15 AM Pacific for Daniel Reyes, at 1845 East 8th Street, Chico, California, 95973, with callback number 530-555-0148. Is everything correct, and may I book it?",
      ],
      ["caller", 105.68, "Yeah, that sounds fine."],
      ["tool", 108.48, "Booking the appointment"],
      [
        "agent",
        110.33,
        "Your service call for the kitchen sink leak is booked for Monday, August 24th at 8:15 AM Pacific. Do you need anything else?",
      ],
      ["caller", 118.39, "No. Thank you."],
      ["agent", 120.39, "Thank you for calling. Goodbye."],
    ],
  },
  {
    id: "emergency",
    label: "Broken AC",
    outcome: "Escalated",
    tone: "#f5a623",
    photo: "/projects/demos/call-urgent.webp",
    audio: "/projects/demos/call-emergency.m4a",
    duration: 116,
    lines: [
      [
        "agent",
        0.57,
        "Thank you for calling Nine Mile Heating and Air. I'm a virtual receptionist, and this call is recorded. How can I help you today?",
      ],
      [
        "caller",
        8.76,
        "I turned on my AC this morning and it made a weird sound. It's not turning on, and it's super hot in my apartment right now.",
      ],
      [
        "agent",
        21.16,
        "I'm sorry you're dealing with that heat. I've noted that the AC made a strange sound and won't turn on. May I have your full name?",
      ],
      ["caller", 29.66, "I'm Marcus Chin."],
      ["agent", 31.72, "Thanks, Marcus. What callback number should the office use?"],
      ["caller", 37.03, "530-555-0182."],
      [
        "agent",
        41.73,
        "What's the full service address, including the house number, street, city, state, and ZIP?",
      ],
      ["caller", 47.98, "I'm at 725 Vallombrosa Avenue in Chico, 95926."],
      [
        "agent",
        55.28,
        "I have 725 Vallombrosa Avenue, Chico, California, 95926. How do you spell Vallombrosa?",
      ],
      ["caller", 64.29, "V-A-L-L-O-M-B-R-O-S-A."],
      [
        "agent",
        71.07,
        "I have your message as urgent because the AC won't turn on in the extreme heat. No technician or dispatch is confirmed. Marcus Chin, callback number 530-555-0182, at 725 Vallombrosa Avenue, Chico, California, 95926. Is that correct?",
      ],
      ["caller", 101.7, "Yes."],
      ["tool", 103.41, "Urgent message recorded"],
      [
        "agent",
        103.92,
        "Your confirmed message was recorded for office review. The office will review it and call back as soon as it can. Is there anything else you need?",
      ],
      ["caller", 113.23, "No, thanks."],
      ["agent", 114.29, "Thank you for calling. Goodbye."],
    ],
  },
  {
    id: "safety",
    label: "Sparks",
    outcome: "Told to call 911",
    tone: "#e5484d",
    photo: "/projects/demos/call-safety.webp",
    audio: "/projects/demos/call-safety.m4a",
    duration: 21,
    lines: [
      [
        "agent",
        0.69,
        "Thank you for calling Lantern Electric. I'm a virtual receptionist, and this call is recorded. How can I help you today?",
      ],
      [
        "caller",
        8.67,
        "There's sparks and a little bit of smoke coming from my breaker panel. I just noticed it.",
      ],
      [
        "agent",
        15.14,
        "Please leave the dangerous area now and call 911 or the appropriate utility from a safe location. Goodbye.",
      ],
    ],
  },
];
