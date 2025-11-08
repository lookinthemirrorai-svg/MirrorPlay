import ResultsCard from "../ResultsCard";

export default function ResultsCardExample() {
  return (
    <ResultsCard
      tone="calm"
      score={85}
      tips={[
        "Pause for 2 seconds before responding",
        "Practice paraphrasing what you heard",
        "Use 'I feel' statements to express yourself",
      ]}
      onRetry={() => console.log("Retry clicked")}
      onContinue={() => console.log("Continue clicked")}
    />
  );
}
