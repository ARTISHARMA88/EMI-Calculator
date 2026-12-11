interface BreakdownBarProps {
  principal: number;
  interest: number;
}

export function BreakdownBar({ principal, interest }: BreakdownBarProps) {
  const total = principal + interest;
  const hasData = total > 0;
  const principalShare = hasData ? Math.round((principal / total) * 100) : 0;
  const interestShare = hasData ? 100 - principalShare : 0;

  const label = hasData
    ? `Principal ${principalShare}%, interest ${interestShare}% of total payment`
    : 'Breakdown unavailable';

  return (
    <figure className="breakdown">
      <svg className="breakdown__bar" width="100%" height="10" role="img" aria-label={label}>
        <rect
          className={hasData ? 'breakdown__interest' : 'breakdown__empty'}
          width="100%"
          height="10"
          rx="5"
        />
        {hasData && (
          <rect
            className="breakdown__principal"
            width={`${(principal / total) * 100}%`}
            height="10"
            rx="5"
          />
        )}
      </svg>

      <figcaption className="breakdown__legend" aria-hidden="true">
        <span>
          <i className="breakdown__dot breakdown__dot--principal" />
          Principal {hasData ? `${principalShare}%` : '–'}
        </span>
        <span>
          <i className="breakdown__dot breakdown__dot--interest" />
          Interest {hasData ? `${interestShare}%` : '–'}
        </span>
      </figcaption>
    </figure>
  );
}
