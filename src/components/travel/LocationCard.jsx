import React from 'react';
import { Link } from 'gatsby';

const LocationCard = ({ guide }) => (
  <Link to={`/travel-lists/${guide.slug}/`} className="project location-card">
    <div className="project-card__media">
      <img src={guide.image} alt="" loading="lazy" />
      <h2 className="project-card__title">{guide.title}</h2>
    </div>
    <span className="project-card__line">
      {guide.country}: {guide.groups.reduce((total, group) => total + group.places.length, 0)} places to save
    </span>
  </Link>
);

export default LocationCard;
