interface SurveyResultsProps {
  results: { questionId: number; questionText: string; values: string[] }[];
  isPending: boolean;
  onSend: () => void;
  onBack: () => void;
}
export default function SurveyResults({
  results,
  isPending,
  onSend,
  onBack,
}: SurveyResultsProps) {
  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4">Review your answers</h2>
      <dl className="space-y-4 mb-6">
        {results.map((result) => (
          <div key={result.questionId}>
            <dt className="font-semibold">{result.questionText}</dt>
            <dd className="whitespace-pre-wrap">{result.values.join('; ')}</dd>
          </div>
        ))}
      </dl>
      <div className="flex justify-between">
        <button
          disabled={isPending}
          onClick={onBack}
          className="px-4 py-2 bg-gray-400 text-white rounded-lg"
        >
          Back to Questions
        </button>
        <button
          disabled={isPending}
          onClick={onSend}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50"
        >
          {isPending ? 'Sending...' : 'Send Results'}
        </button>
      </div>
    </div>
  );
}
