/* Panal Game AI: pausas comerciales.
   Aquí van los anuncios de tus patrocinadores. Se muestra uno cada `every` misiones terminadas.
   Cada anuncio: brand (marca), title, text, img (imagen del juego, p. ej. 'assets/sponsor-x.webp') o video ('assets/x.mp4'),
   url (debe empezar con https://; si está vacío no se muestra botón) y cta (texto del botón). */
window.PSPON = {
 every: 3,
 ads: [
  {brand: 'Panal Academy', title: 'Panal Academy: aprende IA con personas expertas', text: 'Cursos en vivo para llevar lo que aprendiste en el juego a tu escuela o tu trabajo. Muy pronto.', img: 'assets/bee-study.webp', url: '', cta: 'Quiero saber más'},
  {brand: 'Panal Labs', title: 'Panal Labs: construye tus propios agentes', text: 'El laboratorio donde los proyectos de IA se vuelven reales. Próximamente abrimos lugares para equipos y emprendedores.', img: 'assets/bee-think.webp', url: '', cta: 'Conocer Panal Labs'},
  {brand: 'Panal Game AI', title: 'Tu marca aquí', text: '¿Tienes un producto para estudiantes o profesionales de la tecnología? Anúnciate en las pausas comerciales de Panal Game AI.', img: 'assets/logo-game.webp', url: '', cta: 'Anunciarme'}
 ]
};
