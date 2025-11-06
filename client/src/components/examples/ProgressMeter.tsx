import ProgressMeter from '../ProgressMeter';

export default function ProgressMeterExample() {
  return (
    <div className="space-y-4">
      <ProgressMeter score={85} label="calm" />
      <ProgressMeter score={65} label="curious" />
      <ProgressMeter score={40} label="defensive" />
    </div>
  );
}
