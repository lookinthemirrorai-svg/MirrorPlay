import SessionHistory from "../SessionHistory";

export default function SessionHistoryExample() {
  const sessions = [
    {
      id: "1",
      tone: "calm",
      score: 85,
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      text: "I feel unheard when people interrupt me during important conversations.",
    },
    {
      id: "2",
      tone: "curious",
      score: 72,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      text: "I wonder what makes them feel the need to cut me off mid-sentence.",
    },
    {
      id: "3",
      tone: "neutral",
      score: 65,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
      text: "Sometimes people interrupt because they are excited to share their thoughts.",
    },
  ];

  return <SessionHistory sessions={sessions} />;
}
