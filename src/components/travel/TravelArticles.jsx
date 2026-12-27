import React from 'react';

const TravelArticles = ({ articles }) => (
  <footer className="travel-articles">
    <p>
      Sources:{' '}
      {articles.map((article, index) => (
        <React.Fragment key={article.id}>
          {index > 0 && ', '}
          <a href={article.href} target="_blank" rel="noopener noreferrer">{article.label}</a>
        </React.Fragment>
      ))}
    </p>
    {articles.filter(article => article.disclosure).map(article => (
      <p key={article.id}>{article.label}: {article.disclosure}</p>
    ))}
  </footer>
);

export default TravelArticles;
