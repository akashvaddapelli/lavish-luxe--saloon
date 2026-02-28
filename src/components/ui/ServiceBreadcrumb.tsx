import { Link } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface ServiceBreadcrumbProps {
  items: BreadcrumbItem[];
  backLabel?: string;
  backTo?: string;
}

export default function ServiceBreadcrumb({ items, backLabel, backTo }: ServiceBreadcrumbProps) {
  return (
    <div className="mb-8">
      {/* Back link */}
      {backLabel && backTo && (
        <Link
          to={backTo}
          className="font-headline inline-block mb-2 transition-all duration-200"
          style={{
            fontSize: 13,
            letterSpacing: '0.08em',
            color: '#7A5C4D',
            textDecoration: 'none',
            fontWeight: 400,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = '#5A3B2E';
            e.currentTarget.style.textDecoration = 'underline';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = '#7A5C4D';
            e.currentTarget.style.textDecoration = 'none';
          }}
        >
          ← {backLabel}
        </Link>
      )}

      {/* Breadcrumb trail */}
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-0 list-none p-0 m-0">
          {items.map((item, i) => {
            const isLast = i === items.length - 1;
            return (
              <li key={i} className="flex items-center">
                {i > 0 && (
                  <span
                    className="font-headline mx-2 select-none"
                    style={{ fontSize: 13, color: '#7A5C4D', opacity: 0.5 }}
                    aria-hidden
                  >
                    /
                  </span>
                )}
                {isLast || !item.to ? (
                  <span
                    className="font-headline"
                    style={{
                      fontSize: 13,
                      letterSpacing: '1px',
                      color: '#7A5C4D',
                      opacity: 0.6,
                      fontWeight: 400,
                    }}
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    className="font-headline transition-all duration-200"
                    style={{
                      fontSize: 13,
                      letterSpacing: '1px',
                      color: '#7A5C4D',
                      textDecoration: 'none',
                      fontWeight: 400,
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = '#5A3B2E';
                      e.currentTarget.style.textDecoration = 'underline';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.color = '#7A5C4D';
                      e.currentTarget.style.textDecoration = 'none';
                    }}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
