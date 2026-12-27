import React from 'react';

const TravelSources = ({ sources, articles }) => (
  <span className="travel-place__sources">
    {articles.filter(article => sources.includes(article.id)).map(article => (
      <a key={article.id} href={article.href} target="_blank" rel="noopener noreferrer">
        {article.label}
      </a>
    ))}
  </span>
);

export default TravelSources;
