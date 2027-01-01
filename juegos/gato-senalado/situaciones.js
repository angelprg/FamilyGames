// Una situación por línea; agrega o quita las que quieras. Cada tema empieza con # id | nombre | título final.
// Dentro de un tema, todas apuntan a lo mismo (por ejemplo, en "miedos" se señala a quien se asustaría),
// para que el título del final tenga sentido. Para jugar en familia, de 12 años en adelante.
const TEXTO = `
# miedos | Miedos | Gato gallina
Sale un ratón debajo del sillón. ¿Quién sería la primera persona en correr?
Se va la luz y se oye un ruido en la cocina. ¿Quién gritaría primero?
Una cucaracha voladora entra a la sala. ¿Quién abandonaría a la familia para salvarse?
Entramos a una casa embrujada de feria. ¿Quién saldría por donde entró?
Hay una araña en la regadera. ¿Quién decidiría no bañarse hoy?
Vemos una película de terror. ¿Quién la vería completa entre los dedos?
El avión se mueve tantito. ¿Quién ya se estaría despidiendo de todos?
Nos subimos a la montaña rusa más alta. ¿Quién se arrepentiría justo cuando ya arrancó?
Un payaso se acerca a saludar. ¿Quién se escondería detrás de alguien más?
Acampamos y algo se mueve afuera de la tienda. ¿Quién despertaría a todos por una ardilla?
Cruzamos un puente colgante. ¿Quién lo pasaría a gatas?
Toca vacuna. ¿Quién necesitaría que le den la mano?
El elevador se detiene entre dos pisos. ¿Quién entraría en pánico en tres segundos?
Nadamos en el mar y un alga toca un pie. ¿Quién juraría que era un tiburón?
Hay que bajar al sótano por una caja. ¿Quién inventaría que le duele la rodilla?
Suena el teléfono a las 3 de la mañana. ¿Quién se taparía hasta la cabeza?
Un ganso enojado nos persigue en el parque. ¿Quién correría más rápido que todos?
Una muñeca antigua aparece en otro lugar de la casa. ¿Quién se mudaría esa misma noche?
Explota un globo sin avisar. ¿Quién brincaría más alto?
Nos perdemos en la carretera de noche. ¿Quién aseguraría que vio a alguien parado en la curva?
Se atora la puerta del baño de un restaurante. ¿Quién ya estaría pidiendo un helicóptero?
Un gato negro se cruza en el camino. ¿Quién regresaría a la casa a empezar el día de nuevo?
Hay que cruzar un cuarto oscuro para prender la luz. ¿Quién lo haría corriendo?
Una abeja entra al coche. ¿Quién bajaría del coche en movimiento si pudiera?
El espejo se empaña y aparece una cara feliz dibujada. ¿Quién no volvería a entrar a ese baño?
Hay que subir a la azotea por la pelota. ¿Quién se quedaría abajo "deteniendo la escalera"?
Truena muy fuerte. ¿Quién terminaría debajo de la cobija de alguien más?
Un sapo brinca a la sala. ¿Quién se subiría a la mesa?
Vamos a un museo de cera. ¿Quién juraría que una figura parpadeó?
Hay que sacarse sangre. ¿Quién se desmayaría con solo ver el algodón?
El cuarto tiene un clóset que se abre solo. ¿Quién dormiría en la sala con todas las luces prendidas?
Un maniquí aparece en el pasillo. ¿Quién le pediría perdón antes de correr?
Vamos en lancha y se mueve. ¿Quién pediría dos chalecos salvavidas?
Un murciélago vuela encima de la cena. ¿Quién se escondería bajo la mesa con todo y plato?
Le hacen cosquillas por detrás en la oscuridad. ¿Quién lanzaría un golpe de karate?
Hay que mirar hacia abajo desde el piso 50. ¿Quién abrazaría la pared?
Se oye "buuu" desde el clóset. ¿Quién contestaría llorando que no hay nadie en casa?
Un perrito chiquito ladra muy fuerte. ¿Quién cruzaría la calle?
Hay una lagartija en la almohada. ¿Quién le cedería el cuarto para siempre?
Toca dormir en una casa que no conocemos. ¿Quién revisaría debajo de la cama tres veces?
Nos cuentan la leyenda de la Llorona. ¿Quién pediría compañía para ir al baño?
En el acuario, el tiburón nos ve fijamente. ¿Quién dejaría de respirar?
Hay un simulacro de temblor. ¿Quién creería que es de verdad aunque ya avisaron?
Alguien se esconde para asustarnos. ¿Quién caería todas las veces?
La casa cruje de noche. ¿Quién despertaría a todos para hacer una junta?
Un cangrejo camina hacia nosotros en la playa. ¿Quién dejaría la toalla y las sandalias?
Nos toca el dentista. ¿Quién se agarraría del marco de la puerta?
La niebla no deja ver nada. ¿Quién iría agarrando de la playera a alguien?
Aparece un globo rojo en la coladera. ¿Quién se cambiaría de ciudad?
Un mono nos roba la gorra. ¿Quién le entregaría también la cartera para que se vaya?

# valor | Valor | Gato con botas
Un oso entra al campamento. ¿Quién intentaría negociar con él?
Alguien tiene que aventarse primero del paracaídas. ¿Quién brincaría sin pensarlo?
Llegan los extraterrestres a la azotea. ¿Quién saldría a darles la bienvenida?
Hay que sacar un murciélago de la casa. ¿Quién lo haría con una cubeta y mucha fe?
Estamos en un apocalipsis zombi. ¿Quién sería líder del grupo?
Un león se escapa del zoológico. ¿Quién querría tomarse una foto con él?
Nos sirven la salsa más picosa del mundo. ¿Quién se la tomaría a cucharadas por orgullo?
Un mago pide una persona voluntaria para partirla en dos. ¿Quién levantaría la mano?
Alguien se mete en la fila. ¿Quién sí le reclamaría?
Naufragamos. ¿Quién construiría una balsa aunque nunca haya clavado un clavo?
Ofrecen un viaje a Marte sin regreso. ¿Quién preguntaría a qué hora salen?
Hay que cantar sin ensayo frente a mil personas. ¿Quién aceptaría?
El perro más bravo de la colonia tiene nuestro balón. ¿Quién iría por él?
Nos persigue un dinosaurio. ¿Quién se quedaría atrás para distraerlo?
Nos retan a entrar al panteón a medianoche. ¿Quién iría adelante con la linterna?
Hay que decirle al chef famoso que su sopa está fea. ¿Quién se lo diría?
Encontramos una puerta secreta en la pared. ¿Quién entraría antes de que termináramos de verla?
El lago está helado. ¿Quién se echaría el primer clavado?
Un toro anda suelto en la calle. ¿Quién sacaría el mantel rojo?
Hay que dormir una noche en un castillo embrujado por un millón de pesos. ¿Quién sí cobraría?
Se nos acaba la comida en el bosque. ¿Quién se internaría a buscar más con una cuchara como arma?
Hay un fantasma en el ático. ¿Quién subiría a cobrarle renta?
Un cocodrilo bloquea el camino. ¿Quién propondría brincarlo?
Nos ofrecen manejar un tren sin saber cómo. ¿Quién ya tendría puesta la gorra?
Llega la policía intergaláctica. ¿Quién hablaría por todos?
Falta una persona para el equipo de lucha libre. ¿Quién ya tendría nombre y máscara?
Hay que rescatar un gatito de un árbol altísimo. ¿Quién subiría sin escalera?
El volcán empieza a echar humo. ¿Quién iría a asomarse?
Hay que probar un invento que tal vez explota. ¿Quién apretaría el botón?
Un pirata nos reta a un duelo. ¿Quién aceptaría con un palo de escoba?
Se necesita a alguien para domar un caballo salvaje. ¿Quién diría "pásenme la silla"?
Hay un cable suelto y dos colores. ¿Quién cortaría el rojo sin preguntar?
Nos perdemos en la selva. ¿Quién diría "síganme" sin tener idea?
Una tribu de gallinas toma la casa. ¿Quién encabezaría la resistencia?
Hay que pedir permiso para algo imposible. ¿Quién iría a dar la cara por todos?
Una ola gigante se acerca. ¿Quién sacaría la tabla de surf?
Se busca piloto para un globo aerostático. ¿Quién se subiría con una torta y ya?
Hay que entrar a una cueva por un tesoro. ¿Quién entraría en primer lugar?
Nos retan a cruzar el desierto en bicicleta. ¿Quién ya estaría inflando las llantas?
Hay un examen sorpresa de baile frente a todo el barrio. ¿Quién pasaría al frente?
Un gigante toca la puerta. ¿Quién le abriría para preguntarle qué se le ofrece?
Hay que regresar algo sin ticket de compra. ¿Quién lograría que se lo cambien?
Alguien molesta a una persona en la calle. ¿Quién se metería a defenderla?
El barco se hunde. ¿Quién se regresaría por los bocadillos?
Nos invitan a nadar con tiburones. ¿Quién preguntaría si se pueden acariciar?
Hay que dar un discurso en otro idioma. ¿Quién lo improvisaría completo?
Se cae el puente. ¿Quién propondría lanzarnos con una liana?
Un dragón cuida la salida. ¿Quién intentaría hacerle cosquillas?
Nos cae un rayo cerca. ¿Quién saldría a grabar el siguiente?
Una banda famosa necesita baterista esta noche. ¿Quién diría que sabe tocar sin saber?

# asco | Sin asco | Gato de estómago de acero
Estamos en una isla desierta, con hambre. ¿Quién sería la primera persona en comerse una cucaracha?
Se cae la última papita al piso. ¿Quién se la comería, aunque ya pasaron diez minutos?
El refri tiene un recipiente misterioso de hace un mes. ¿Quién lo probaría para ver si sigue bueno?
Hay que destapar el baño y no hay guantes. ¿Quién lo haría?
Una mosca cae en la sopa. ¿Quién la sacaría y seguiría comiendo?
Nos ofrecen helado sabor pescado. ¿Quién pediría dos bolas?
Hay un pelo en el pastel. ¿Quién diría "no pasa nada" y se comería la rebanada?
No hay agua en una semana. ¿Quién sería la persona más feliz por no bañarse?
Encontramos un chicle pegado debajo de la mesa. ¿Quién preguntaría de qué sabor es?
Solo queda un cepillo de dientes para todos. ¿Quién diría "yo sí lo uso"?
Un perro le lame toda la cara. ¿Quién ni se limpiaría?
El menú es de gusanos, hormigas y ojos de pescado. ¿Quién pediría de todo?
El calcetín lleva cuatro días de uso continuo. ¿Quién diría que todavía aguanta uno más?
Hay que sacar una moneda del fondo del bote de basura. ¿Quién metería el brazo completo?
El queso ya tiene pelitos verdes. ¿Quién le quitaría tantito y a comer?
Alguien dejó un taco mordido en la mesa. ¿Quién lo terminaría sin preguntar de quién era?
Hay que pasar descalzos por un lodazal lleno de ranas. ¿Quién iría cantando?
Encontramos una torta olvidada en la mochila de la escuela. ¿Quién la abriría para olerla?
Nos retan a tomar licuado de ajo, sardina y chocolate. ¿Quién pediría popote?
Una paloma deja un regalito en su playera. ¿Quién se limpiaría con la mano y seguiría platicando?
Hay que elegir entre tocar un pulpo o besar un sapo. ¿Quién haría las dos?
La leche huele raro. ¿Quién diría que así sabe la de verdad?
Una gaviota nos roba una papa y la tira. ¿Quién la levantaría y se la comería?
Hay que limpiar la jaula de los changos. ¿Quién lo haría silbando?
Hay pizza fría de hace tres días. ¿Quién la desayunaría con gusto?
Encontramos un dulce sin envoltura en el sillón. ¿Quién le soplaría y a la boca?
Nos ofrecen chapulines con chocolate. ¿Quién repetiría plato?
Su helado se cae en la arena. ¿Quién diría que le da textura?
Hay que meter la mano en una caja con algo viscoso. ¿Quién la metería primero?
Estornudan sobre la botana. ¿Quién seguiría comiendo como si nada?
El vaso tiene una hormiga nadando. ¿Quién se la tomaría como proteína?
Un bebé le ofrece una galleta ya chupada. ¿Quién se la comería para no hacerle el feo?
Hay que juntar lombrices para pescar. ¿Quién las guardaría en la bolsa del pantalón?
Hay que oler tres zapatos y adivinar de quién son. ¿Quién ganaría?
Nos dan sopa de lengua, tripa y sorpresa. ¿Quién pediría más sorpresa?
No hay cubiertos ni servilletas. ¿Quién sería más feliz comiendo espagueti?
Se tapó el lavabo con cabello. ¿Quién lo sacaría con los dedos?
El camarón todavía tiene ojos. ¿Quién se lo comería viéndolo de frente?
Hay que bañar a un perro que se revolcó en basura. ¿Quién lo abrazaría primero?
Encontramos una paleta pegada en una cobija. ¿Quién le quitaría las pelusas?
Pisa algo sospechoso en el parque. ¿Quién se acercaría a olerlo para confirmar?
El plátano ya está negro. ¿Quién diría que está en su mejor momento?
Hay un concurso de comer chiles en vinagre con malvaviscos. ¿Quién ganaría?
El mole cae en su camisa. ¿Quién lo recogería con una tortilla?
Hay que dormir en un establo. ¿Quién despertaría feliz abrazando a un cerdito?
Le dan a probar comida para gato. ¿Quién le pondría limón y opinaría del sabor?
Encuentra medio gusano en su manzana. ¿Quién se encogería de hombros y seguiría?
Un camello le escupe. ¿Quién se reiría con la boca abierta?
Solo hay agua de florero. ¿Quién preguntaría si tiene hielos?
Una salchicha rueda por el piso del mercado. ¿Quién gritaría "cinco segundos"?

# romance | Romance | Gato enamorado
Llega un mensaje de la persona que le gusta. ¿Quién se pondría como jitomate?
Hay que escribir una carta de amor. ¿Quién entregaría ocho páginas y un dibujo?
Alguien le sonríe en el camión. ¿Quién ya estaría planeando la boda?
Hay una película romántica en la tele. ¿Quién lloraría primero?
Ve a la persona que le gusta en la calle. ¿Quién chocaría con un poste?
Hay que dar una serenata. ¿Quién llegaría con mariachi, globos y una botarga?
Le preguntan "¿te gusta alguien?". ¿Quién cambiaría de tema peor?
Le mandan un corazón por error. ¿Quién haría junta familiar para analizarlo?
¿Quién pondría a sus mascotas de testigos en su boda?
Le da "me gusta" sin querer a una foto de hace cinco años. ¿Quién tiraría el celular al río?
Está en su primera cita y le ponen la cuenta enfrente. ¿Quién se daría cuenta ahí de que olvidó la cartera?
¿Quién se enamoraría de un personaje de caricatura y lo defendería con argumentos?
Le piden un poema en este momento. ¿Quién rimaría "amor" con "tenedor"?
¿Quién ensayaría frente al espejo lo que le va a decir a la persona que le gusta?
¿Quién se pondría medio litro de perfume para ir a la tienda por si se encuentra a alguien?
Ve una estrella fugaz. ¿Quién pediría que le contesten el mensaje?
¿Quién diría "no me gusta" mientras sonríe como si sí?
Le cantan una canción dedicada frente a todos. ¿Quién saldría corriendo de la emoción?
¿Quién investigaría tanto a quien le gusta que sabría cómo se llama el perro de su prima?
¿Quién les pondría nombre a los hijos que tendría con alguien que conoció hace diez minutos?
Le regalan una flor. ¿Quién la guardaría en un libro durante veinte años?
Un mesero le guiña el ojo. ¿Quién volvería a ese restaurante toda la semana?
Le preguntan qué busca en una persona. ¿Quién sacaría una lista de tres páginas?
Hay baile y suena una canción lenta. ¿Quién desaparecería al baño?
¿Quién practicaría su firma con el apellido de la persona que le gusta?
¿Quién le pondría una canción a cada persona que le ha gustado?
Ve una boda en la calle. ¿Quién lloraría aunque no conozca a nadie?
¿Quién escribiría un mensaje, lo borraría y lo volvería a escribir cuarenta veces?
¿Quién llegaría dos horas antes a una cita "por si hay tráfico"?
¿Quién se aprendería todo sobre un deporte solo porque le gusta a alguien?
Le dicen "qué bonita sonrisa". ¿Quién contestaría "gracias, son mis dientes"?
¿Quién dedicaría una canción en la radio con todo y nombre completo?
¿Quién organizaría una propuesta de matrimonio con delfines y fuegos artificiales?
Le mandan solo un "hola". ¿Quién pediría consejo a toda la familia para contestar?
¿Quién se enamoraría en vacaciones y querría mudarse a esa playa?
¿Quién usaría la frase para ligar más cursi del mundo y estaría feliz con ella?
¿Quién haría de cupido entre dos amigos y terminaría organizando la boda?
¿Quién fingiría que le gusta el brócoli para impresionar a alguien?
Pasa la persona que le gusta. ¿Quién de pronto caminaría como en pasarela?
¿Quién vería una telenovela y les gritaría consejos a los personajes?
¿Quién saludaría a la persona que le gusta con un "buenas noches" a mediodía?
¿Quién guardaría el boleto del cine de su primera cita como si fuera un tesoro?
¿Quién le pondría a su mascota un nombre de pareja famosa?
¿Quién le preguntaría al horóscopo si ya le toca encontrar el amor?
Le tocan la mano sin querer. ¿Quién no se la lavaría en una semana?
¿Quién cocinaría una cena romántica y quemaría hasta la ensalada?
¿Quién cantaría canciones de desamor sin haber terminado con nadie?
¿Quién haría un corazón gigante con pétalos y luego estornudaría encima?
¿Quién creería que alguien le coquetea cuando solo le están dando su cambio?
¿Quién se acordaría de la fecha exacta en que conoció a cada amor platónico?

# incomodo | Momentos incómodos | Gato metepatas
Alguien saluda a la persona de atrás. ¿Quién le contestaría el saludo con mucha emoción?
En pleno silencio se oye un ruido sospechoso. ¿Quién le echaría la culpa a la silla?
¿Quién le diría "te quiero, adiós" a alguien del banco por teléfono?
¿Quién empujaría durante un minuto una puerta que dice "jale"?
Le cuentan un secreto. ¿Quién lo soltaría sin querer en la cena?
¿Quién se reiría en el momento más serio de una ceremonia?
¿Quién mandaría la captura de pantalla justo a la persona de la que estaba hablando?
¿Quién olvidaría el nombre de alguien a quien ve todas las semanas?
¿Quién dejaría el micrófono prendido en una videollamada mientras canta?
¿Quién abrazaría por la espalda a una persona desconocida creyendo que era de la familia?
Le dan un regalo horrible. ¿A quién se le notaría en la cara?
El mesero dice "provecho". ¿Quién contestaría "igualmente"?
¿Quién se tropezaría y luego fingiría que iba trotando?
¿Quién llegaría con disfraz a una fiesta que no era de disfraces?
¿Quién felicitaría a alguien por su cumpleaños el día equivocado, con pastel y todo?
Le cantan Las Mañanitas. ¿Quién no sabría qué hacer con las manos?
¿Quién se subiría al coche equivocado y hasta se pondría el cinturón?
¿Quién saldría de su casa con las pantuflas puestas y se daría cuenta hasta llegar?
¿Quién se quedaría platicando con un maniquí creyendo que era una persona?
No escuchó la pregunta por tercera vez. ¿Quién diría "sí, claro" y cruzaría los dedos?
Le toca abrir regalos frente a todos. ¿Quién agradecería antes de ver qué es?
¿Quién le diría "mamá" a una maestra o a su jefa?
¿Quién aplaudiría a la mitad del concierto creyendo que ya acabó?
¿Quién contaría un chiste, nadie se reiría y lo explicaría tres veces?
¿Quién se despediría de alguien y luego caminaría hacia el mismo lado?
El brindis es en un minuto. ¿Quién acabaría hablando de algo que nadie entiende?
¿Quién entraría al baño equivocado y saludaría a todos por educación?
¿Quién se sentaría en una silla que dice "pintura fresca"?
¿Quién traería la etiqueta de la ropa colgando todo el día?
¿Quién mandaría un audio cantando al grupo del trabajo o de la escuela?
¿Quién iría a un funeral y se presentaría con la familia equivocada?
¿Quién chocaría la mano cuando la otra persona quería darle un abrazo?
¿Quién se atoraría en un columpio para niños chiquitos?
¿Quién pediría la cuenta en casa de su tía?
¿Quién rompería algo en una tienda y trataría de armarlo de nuevo?
¿Quién le hablaría a un espejo creyendo que alguien venía de frente?
¿Quién diría "no vine a cenar" y se comería tres platos?
¿Quién preguntaría por el final de la película antes de que empiece?
¿Quién se dormiría y roncaría en plena obra de teatro?
¿Quién empezaría a cantar con los audífonos puestos en el transporte?
¿Quién se echaría porras en voz alta en una competencia que va perdiendo?
¿Quién saldría con la espuma de la pasta de dientes en la cara?
¿Quién felicitaría a la novia por la boda equivocada?
¿Quién contestaría en voz alta una pregunta que era para otra persona?
¿Quién le daría la mano a un mesero que solo quería recoger el plato?
¿Quién se pondría la playera al revés en la foto familiar más importante?
¿Quién activaría la alarma de una tienda sin haber comprado nada?
¿Quién se atoraría con la cinta de la fila del banco y tiraría todos los postes?
¿Quién se comería la decoración del pastel y resultaría que era de plástico?
¿Quién saludaría de beso a alguien que solo venía a leer el medidor?

# absurdo | Absurdos | Gato de otra galaxia
Despertamos convertidos en gatos. ¿Quién ni notaría la diferencia?
¿Quién adoptaría una piedra, le pondría nombre y le festejaría su cumpleaños?
Nos dan un millón de pesos para gastar en una hora. ¿Quién compraría puros dulces?
¿Quién sería presidente de un país de patos?
Un robot quiere dominar el mundo. ¿Quién se haría su mejor amigo para salvarse?
¿Quién se pasaría la tarde persiguiendo el punto rojo de un láser?
¿Quién discutiría con el GPS y perdería?
Hay que vivir un año dentro de un supermercado. ¿Quién ya tendría elegido su pasillo?
¿Quién entrenaría a una gallina para que pasee con correa?
Si los refrigeradores hablaran, ¿de quién se quejaría más el nuestro?
¿Quién abriría un museo de calcetines perdidos?
¿Quién se iría a vivir con los pingüinos porque "ellos sí entienden"?
Viajamos a la época de los dinosaurios. ¿Quién intentaría montar uno antes de saludar?
¿Quién ganaría un concurso mundial de dormir?
¿Quién pediría como superpoder que nunca se le acaben las tortillas?
Un genio concede tres deseos. ¿Quién gastaría uno en saber qué hay de comer?
¿Quién le haría un funeral con discursos a una planta?
¿Quién se disfrazaría de arbusto para no lavar los trastes?
Nos contrata un circo. ¿Quién terminaría de bala humana?
¿Quién aguantaría un mes de encierro con un loro que solo sabe decir "¿y luego?"?
¿Quién le pediría disculpas a un mueble después de pegarle con el dedo chiquito?
¿Quién inventaría un idioma y se enojaría porque nadie lo habla?
Llueven albóndigas. ¿Quién saldría con un plato y un bolillo?
¿Quién postularía a su mascota para alcalde?
Nos volvemos invisibles por un día. ¿Quién lo usaría solo para comer sin que le digan nada?
¿Quién le ganaría a todos en un concurso de caras feas?
¿Quién construiría una nave espacial con cajas de cereal?
¿Quién declararía su cuarto como país independiente?
Las vacas aprenden a hablar. ¿Quién se haría su representante artístico?
¿Quién se casaría con una tele si fuera legal?
¿Quién haría huelga por falta de botana?
Nos hacen una estatua. ¿Quién pediría que la suya fuera de queso?
¿Quién le enseñaría a un pez a jugar futbol?
¿Quién saldría en las noticias por perseguir un camión de helados?
Podemos cambiar de lugar con un animal. ¿Quién elegiría ser perezoso y nadie lo notaría?
¿Quién hablaría con las plantas y aseguraría que le contestan?
¿Quién ganaría la medalla de oro en no encontrar lo que trae en la mano?
¿Quién haría una película donde interpreta a todos los personajes?
Viajamos al futuro. ¿Quién preguntaría primero cuánto cuestan los tacos?
¿Quién iría a un concurso de dobles de sí mismo y quedaría en segundo lugar?
¿Quién pondría un restaurante que solo sirve cereal?
¿Quién se perdería dentro de su propia casa?
¿Quién usaría una sandía como casco y diría que está de moda?
¿Quién convencería a unos extraterrestres de llevarse la tarea o el trabajo?
Hay que ponerle nombre a un planeta. ¿Quién le pondría el suyo?
¿Quién formaría una banda de rock con puras ollas?
¿Quién contrataría a un pato como abogado?
¿Quién se quedaría viendo la lavadora como si fuera una serie?
¿Quién tendría una discusión muy seria con una máquina de refrescos?
Se acaba el mundo en una hora. ¿Quién usaría cincuenta minutos en decidir qué ponerse?
`;

const TEMAS = [];
for (const linea of TEXTO.split('\n').map((l) => l.trim()).filter(Boolean)) {
  if (linea.startsWith('# ')) { const [id, nombre, titulo] = linea.slice(2).split(' | '); TEMAS.push({ id, nombre, titulo, situaciones: [] }); } else TEMAS.at(-1).situaciones.push(linea);
}
module.exports = TEMAS;
