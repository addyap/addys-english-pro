
import React from 'react';
import { Link } from "react-router-dom";
import { featuredTestimonials } from '@/data/testimonials';
import TestimonialCarousel from './TestimonialCarousel';
import { ArrowRight } from 'lucide-react';

/** `excludeName` drops a testimonial already quoted elsewhere on the page. */
const AvisClients: React.FC<{ excludeName?: string }> = ({ excludeName }) => {
  const testimonials = excludeName
    ? featuredTestimonials.filter((t) => t.name !== excludeName)
    : featuredTestimonials;

  return (
    <section className="home-testimonials bg-[#070b22] text-[#F2EDE1] py-16 lg-section" aria-labelledby="avis-clients-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 id="avis-clients-heading" className="text-3xl font-extrabold text-white mb-3 font-heading tracking-tight">
            Avis clients
          </h2>
          <p className="text-base md:text-lg text-[#9aa2c0] mb-10 max-w-2xl mx-auto font-body">
            Ce qu’en disent mes apprenants, sur LinkedIn.
          </p>

          <TestimonialCarousel testimonials={testimonials} autoPlay={false} />

          <div className="mt-10">
            <Link
              to="/temoignages"
              className="home-testimonials-link font-body"
            >
              Voir tous les témoignages
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AvisClients;
