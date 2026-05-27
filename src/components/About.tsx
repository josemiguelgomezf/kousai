const About = () => {
  return (
    <section id="about" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          <p className="font-body text-sm tracking-[0.3em] text-primary mb-3">NUESTRA HISTORIA</p>
          <h2 className="font-heading text-5xl md:text-7xl text-foreground mb-8">
            ¿Por qué Kousai? <span className="text-gradient">Ropa para sacarte una (son)risa</span> 😊
          </h2>
          <p className="font-body text-lg text-muted-foreground leading-relaxed mb-6">
            Cada diseño que creamos lleva un mensaje: la vida es mejor cuando te ríes.
            Nuestra ropa está hecha para quienes se toman la vida con alegría y buscan disfrutar.
          </p>
          <p className="font-body text-lg text-muted-foreground leading-relaxed">
            Diseños originales, con un mensaje directo. Materiales premium y colores alegres.
            Eso es Kousai.
          </p>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
            <div>
              <p className="font-heading text-4xl text-primary">2-3 días</p>
              <p className="font-body text-sm text-muted-foreground mt-1">Preparación</p>
            </div>
            <div>
              <p className="font-heading text-4xl text-primary">Recogida</p>
              <p className="font-body text-sm text-muted-foreground mt-1">En persona</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
