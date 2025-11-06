import ResponseInput from '../ResponseInput';
import { useState } from 'react';

export default function ResponseInputExample() {
  const [value, setValue] = useState('');
  
  return <ResponseInput value={value} onChange={setValue} />;
}
