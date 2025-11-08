import BadgeCollection from "../BadgeCollection";

export default function BadgeCollectionExample() {
  const badges = [
    {
      id: "1",
      name: "First Steps",
      description: "Complete your first practice",
      earned: true,
    },
    {
      id: "2",
      name: "3-Day Streak",
      description: "Practice for 3 days in a row",
      earned: true,
    },
    {
      id: "3",
      name: "Week Warrior",
      description: "Complete a 7-day streak",
      earned: false,
    },
    {
      id: "4",
      name: "Calm Master",
      description: "Score 90+ in calm tone",
      earned: false,
    },
  ];

  return <BadgeCollection badges={badges} />;
}
