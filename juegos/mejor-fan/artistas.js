// Preguntas escritas a mano. Para agregar o corregir: una por línea, así:
//   pregunta | respuesta correcta | mala | mala | mala
// El orden de las opciones se revuelve al jugar. Cada artista necesita al menos 5.

const TEXTO = `
# Arctic Monkeys
¿De qué ciudad inglesa son? | Sheffield | Manchester | Liverpool | Leeds
¿Quién es el vocalista? | Alex Turner | Matt Helders | Jamie Cook | Miles Kane
¿Quién es el baterista? | Matt Helders | Nick O'Malley | Jamie Cook | Alex Turner
¿Quién es el bajista desde 2006? | Nick O'Malley | Andy Nicholson | Jamie Cook | Matt Helders
¿Qué bajista dejó la banda en 2006? | Andy Nicholson | Nick O'Malley | Miles Kane | James Ford
¿Cuál fue su primer disco? | Whatever People Say I Am, That's What I'm Not | Favourite Worst Nightmare | Humbug | AM
¿En qué año salió su primer disco? | 2006 | 2002 | 2009 | 2011
¿En qué año salió “AM”? | 2013 | 2009 | 2011 | 2018
¿En qué disco viene “Do I Wanna Know?”? | AM | Humbug | Suck It and See | The Car
¿En qué disco viene “505”? | Favourite Worst Nightmare | AM | Humbug | Suck It and See
¿En qué disco viene “Fluorescent Adolescent”? | Favourite Worst Nightmare | Humbug | AM | The Car
¿En qué disco viene “Crying Lightning”? | Humbug | AM | Suck It and See | Favourite Worst Nightmare
¿En qué disco viene “Cornerstone”? | Humbug | The Car | AM | Favourite Worst Nightmare
¿En qué disco viene “Mardy Bum”? | Whatever People Say I Am, That's What I'm Not | Humbug | AM | Suck It and See
¿En qué disco viene “There'd Better Be a Mirrorball”? | The Car | AM | Tranquility Base Hotel & Casino | Humbug
¿En qué disco viene “Brianstorm”? | Favourite Worst Nightmare | Humbug | Suck It and See | AM
¿Cuál de sus discos lleva el nombre de un hotel imaginario en la Luna? | Tranquility Base Hotel & Casino | The Car | Humbug | Suck It and See
¿Qué banda tiene Alex Turner con Miles Kane? | The Last Shadow Puppets | The Strokes | Kasabian | Franz Ferdinand
¿Qué líder de Queens of the Stone Age coprodujo “Humbug”? | Josh Homme | Dave Grohl | Jack White | Dan Auerbach
¿Qué canción de The Beatles tocaron en la inauguración de Londres 2012? | Come Together | Help! | Hey Jude | Yesterday
¿Cuál fue su primer número uno en Reino Unido, en 2005? | I Bet You Look Good on the Dancefloor | Mardy Bum | Brianstorm | R U Mine?
¿Qué se ve en la portada de “AM”? | Una onda de sonido | Un hombre fumando | Un coche en una azotea | Un letrero de neón
¿Qué se ve en la portada de su primer disco? | Un hombre fumando | Una onda de sonido | Un edificio de noche | Una guitarra rota
¿Cómo sigue: “Why'd You Only Call Me When You're…”? | High | Lonely | Sad | Gone
¿Para qué película hizo Alex Turner un EP de canciones? | Submarine | Trainspotting | Scott Pilgrim | Drive

# Babasónicos
¿De qué país son? | Argentina | Uruguay | Chile | Colombia
¿En qué localidad del Gran Buenos Aires se formaron? | Lanús | Quilmes | Morón | Tigre
¿Quién es el vocalista? | Adrián Dárgelos | Diego Tuñón | Gustavo Cerati | Mariano Roger
¿Quién es el hermano de Dárgelos en la banda? | Diego Uma | Diego Tuñón | Mariano Roger | Diego Castellano
¿Qué toca Diego Tuñón? | Teclados | Batería | Bajo | Saxofón
¿Qué toca Diego Castellano? | Batería | Teclados | Bajo | Trompeta
¿Qué bajista de la banda murió en 2008? | Gabriel Manelli | Mariano Roger | Diego Tuñón | Tuta Torres
¿Cuál fue su primer disco? | Pasto | Jessico | Trance Zomba | Miami
¿En qué disco viene “Putita”? | Infame | Jessico | Anoche | Mucho
¿En qué disco viene “Irresponsables”? | Infame | Anoche | Jessico | A propósito
¿En qué disco viene “Los calientes”? | Jessico | Infame | Anoche | Miami
¿En qué disco viene “El loco”? | Jessico | Mucho | Infame | Trinchera
¿En qué disco viene “Rubí”? | Jessico | Anoche | Miami | Discutible
¿En qué disco viene “Carismático”? | Anoche | Infame | Jessico | Mucho
¿En qué disco viene “Yegua”? | Anoche | Infame | Mucho | Jessico
¿En qué disco viene “Pijamas”? | Mucho | Anoche | Infame | A propósito
¿En qué disco viene “Cómo eran las cosas”? | Mucho | Jessico | Anoche | Trinchera
¿En qué disco viene “Microdancing”? | Mucho | Infame | Miami | Discutible
¿En qué disco viene “Deshoras”? | A propósito | Mucho | Anoche | Jessico
¿En qué disco viene “La lanza”? | Romantisísmico | Discutible | Trinchera | A propósito
¿En qué disco viene “La pregunta”? | Discutible | Trinchera | Romantisísmico | Mucho
¿En qué disco viene “Bye Bye”? | Trinchera | Discutible | Infame | Romantisísmico
¿En qué año salió “Jessico”? | 2001 | 1997 | 2004 | 2008
¿En qué año salió “Infame”? | 2003 | 1999 | 2007 | 2010
¿Cuál de estos discos salió en los noventa? | Dopádromo | Infame | Anoche | Mucho

# Rosalía
¿En qué región de España nació? | Cataluña | Andalucía | Galicia | Madrid
¿Cómo se apellida? | Vila Tobella | García Lorca | Torres Vidal | Vargas Heredia
¿Cuál fue su primer disco? | Los ángeles | El mal querer | Motomami | Lux
¿Quién toca la guitarra en “Los ángeles”? | Raül Refree | Paco de Lucía | El Guincho | Tomatito
¿En qué disco viene “Malamente”? | El mal querer | Los ángeles | Motomami | Lux
¿En qué disco viene “Pienso en tu mirá”? | El mal querer | Motomami | Los ángeles | Lux
¿En qué obra medieval se inspira “El mal querer”? | Flamenca | La Celestina | El Cid | El conde Lucanor
¿Qué canción de Justin Timberlake evoca “Bagdad”? | Cry Me a River | SexyBack | Rock Your Body | Mirrors
¿Con quién canta “Con altura”? | J Balvin y El Guincho | Ozuna y Maluma | Bad Bunny | Rauw Alejandro
¿Con quién canta “Yo x ti, tú x mí”? | Ozuna | J Balvin | Maluma | Anuel AA
¿Con quién canta “La noche de anoche”? | Bad Bunny | Ozuna | Rauw Alejandro | C. Tangana
¿Con quién canta “TKN”? | Travis Scott | Drake | The Weeknd | Pharrell Williams
¿Con quién canta “La fama”? | The Weeknd | Travis Scott | Bad Bunny | James Blake
¿Qué ritmo tiene “La fama”? | Bachata | Merengue | Cumbia | Tango
¿Con quién canta “Linda”? | Tokischa | Karol G | Cardi B | Nathy Peluso
¿Con quién canta “Beso”? | Rauw Alejandro | Ozuna | C. Tangana | J Balvin
¿Con qué integrante de Blackpink canta “New Woman”? | Lisa | Jennie | Rosé | Jisoo
¿Con quién canta “Barefoot in the Park”? | James Blake | Sam Smith | Travis Scott | Frank Ocean
¿En qué año salió “Motomami”? | 2022 | 2018 | 2020 | 2024
¿En qué disco viene “Saoko”? | Motomami | El mal querer | Los ángeles | Lux
¿En qué disco viene “Hentai”? | Motomami | Lux | El mal querer | Los ángeles
¿En qué película de Almodóvar aparece? | Dolor y gloria | Volver | Julieta | Madres paralelas
¿En qué año salió “Lux”? | 2025 | 2021 | 2022 | 2023
¿Qué artista islandesa participa en “Berghain”? | Björk | Laufey | Emilíana Torrini | Hafdís Huld
¿En qué idioma canta “Milionària”? | Catalán | Italiano | Portugués | Francés

# Karol G
¿En qué ciudad nació? | Medellín | Bogotá | Cali | Barranquilla
¿Cuál es su nombre real? | Carolina Giraldo Navarro | Carolina Gómez Restrepo | Karol Gaviria Londoño | Catalina Giraldo Mejía
¿Cuál fue su primer disco? | Unstoppable | Ocean | KG0516 | Mañana será bonito
¿Con quién canta “Tusa”? | Nicki Minaj | Cardi B | Becky G | Anitta
¿En qué año salió “Tusa”? | 2019 | 2016 | 2017 | 2022
¿Con quién canta “Ahora me llama”? | Bad Bunny | Ozuna | Anuel AA | Maluma
¿Con quién canta “Mamiii”? | Becky G | Natti Natasha | Anitta | Shakira
¿Con quién canta “TQG”? | Shakira | Becky G | Rosalía | Nicki Minaj
¿Con quién canta “Secreto”? | Anuel AA | Feid | J Balvin | Ozuna
¿Con quién canta “Qlona”? | Peso Pluma | Feid | Junior H | Natanael Cano
¿Con quién canta “Contigo”? | Tiësto | David Guetta | Calvin Harris | Steve Aoki
¿Con quién canta “Gatúbela”? | Maldy | Ñejo | Arcángel | De la Ghetto
¿Con quién canta “Labios mordidos”? | Kali Uchis | Becky G | Young Miko | Anitta
¿En qué disco viene “Bichota”? | KG0516 | Ocean | Unstoppable | Tropicoqueta
¿En qué disco viene “El barco”? | KG0516 | Ocean | Mañana será bonito | Tropicoqueta
¿En qué disco viene “200 copas”? | KG0516 | Unstoppable | Ocean | Tropicoqueta
¿En qué disco viene “Provenza”? | Mañana será bonito | KG0516 | Ocean | Tropicoqueta
¿En qué disco viene “Mi ex tenía razón”? | Mañana será bonito (Bichota Season) | KG0516 | Ocean | Unstoppable
¿En qué año salió “Mañana será bonito”? | 2023 | 2019 | 2021 | 2025
¿En qué año salió “Tropicoqueta”? | 2025 | 2021 | 2023 | 2019
¿Qué ritmo tiene “Si antes te hubiera conocido”? | Merengue | Bachata | Vallenato | Salsa
¿Para qué película es “Watati”? | Barbie | Encanto | Rápidos y furiosos | Spider-Man
¿En qué serie de Netflix actuó? | Griselda | Narcos | La reina del flow | La casa de papel
¿Qué logró “Mañana será bonito” en el Billboard 200? | Ser el primer disco en español de una mujer en el número 1 | Durar un año completo en el número 1 | Ser el primer disco de reguetón en entrar | Debutar en el último lugar
¿Qué artista panameño canta con ella “Watati”? | Aldo Ranks | Sech | Boza | El Roockie

# Gloria Trevi
¿En qué ciudad nació? | Monterrey | Guadalajara | Tijuana | Ciudad de México
¿Cuál es su apellido real? | Treviño | Trejo | Trevilla | Treviso
¿De qué grupo juvenil formó parte antes de ser solista? | Boquitas Pintadas | Flans | Pandora | Fandango
¿Cuál fue su primer disco? | ¿Qué hago aquí? | Tu ángel de la guarda | Me siento tan sola | Más turbada que nunca
¿En qué disco viene “Dr. Psiquiatra”? | ¿Qué hago aquí? | Tu ángel de la guarda | Me siento tan sola | Una rosa blu
¿En qué disco viene “Pelo suelto”? | Tu ángel de la guarda | ¿Qué hago aquí? | Más turbada que nunca | Gloria
¿En qué disco viene “Zapatos viejos”? | Me siento tan sola | Tu ángel de la guarda | Más turbada que nunca | Una rosa blu
¿En qué disco viene “Con los ojos cerrados”? | Me siento tan sola | ¿Qué hago aquí? | Una rosa blu | Gloria
¿En qué disco viene “La papa sin catsup”? | Más turbada que nunca | Me siento tan sola | ¿Qué hago aquí? | El amor
¿En qué disco viene “El recuento de los daños”? | Más turbada que nunca | Una rosa blu | Gloria | Tu ángel de la guarda
¿En qué disco viene “Todos me miran”? | Una rosa blu | Cómo nace el universo | Gloria | El amor
¿En qué disco viene “Cinco minutos”? | Una rosa blu | Gloria | De película | Me siento tan sola
¿En qué disco viene “Psicofonía”? | Una rosa blu | De película | El amor | Tu ángel de la guarda
¿En qué disco viene “Me río de ti”? | Gloria | Una rosa blu | De película | El amor
¿En qué disco viene “Vestida de azúcar”? | Gloria | El amor | Una rosa blu | Más turbada que nunca
¿En qué disco viene “No querías lastimarme”? | De película | Gloria | El amor | Una rosa blu
¿En qué disco viene “En medio de la tempestad”? | Cómo nace el universo | Una rosa blu | Gloria | De película
¿Cuál fue su primera película como protagonista? | Pelo suelto | Zapatos viejos | Una papa sin catsup | La risa en vacaciones
¿En qué año se estrenó la película “Zapatos viejos”? | 1993 | 1989 | 1998 | 2001
¿Con qué cantante hizo el disco y la gira “Versus”? | Alejandra Guzmán | Paulina Rubio | Thalía | Mónica Naranjo
¿Con quién canta “Grande”? | Mónica Naranjo | Alejandra Guzmán | Yuri | Paulina Rubio
¿Qué telenovela protagonizó en 2013? | Libre para amarte | Amores verdaderos | La tempestad | Qué pobres tan ricos
¿Cuál es el título de la serie de 2023 sobre su vida? | Gloria Trevi: Ellas soy yo | Pelo suelto: la serie | La Trevi | Todos me miran
¿Qué disco sacó en 2004, al volver a los escenarios? | Cómo nace el universo | Una rosa blu | Gloria | El amor
¿En qué año salió “¿Qué hago aquí?”? | 1989 | 1985 | 1993 | 1996

# José José
¿Cuál era su nombre real? | José Rómulo Sosa Ortiz | José Alfredo Soto Ortiz | José Manuel Sosa Esquivel | José Luis Rómulo Pérez
¿Cuál era su apodo? | El Príncipe de la Canción | El Rey del Bolero | El Sol de México | El Divo de Juárez
¿En qué ciudad nació? | Ciudad de México | Guadalajara | Veracruz | Puebla
¿Quién compuso “El triste”? | Roberto Cantoral | Armando Manzanero | Juan Gabriel | Manuel Alejandro
¿En qué lugar quedó con “El triste” en el festival de 1970? | Tercero | Primero | Segundo | Último
¿Quién compuso “Lo pasado, pasado”? | Juan Gabriel | Roberto Cantoral | Camilo Sesto | Armando Manzanero
¿Quién compuso “Si me dejas ahora”? | Camilo Sesto | Juan Gabriel | Manuel Alejandro | José Alfredo Jiménez
¿Quién compuso “Gavilán o paloma”? | Rafael Pérez Botija | Roberto Cantoral | Armando Manzanero | Juan Gabriel
¿Quién compuso las canciones del disco “Secretos”? | Manuel Alejandro | Juan Gabriel | Roberto Cantoral | Camilo Sesto
¿En qué disco viene “Lo dudo”? | Secretos | Reencuentro | Promesas | Cuidado
¿En qué disco viene “He renunciado a ti”? | Secretos | Amor amor | Volcán | Gracias
¿En qué disco viene “Gavilán o paloma”? | Reencuentro | Secretos | Promesas | Vive
¿En qué disco viene “El amar y el querer”? | Reencuentro | Secretos | La nave del olvido | Cuidado
¿En qué disco viene “Amnesia”? | En las buenas... y en las malas | Secretos | Reflexiones | Cuidado
¿En qué disco viene “Preso”? | Gracias | Secretos | Reencuentro | Promesas
¿En qué año salió “Secretos”? | 1983 | 1976 | 1979 | 1989
¿Cómo se llamó la película de 1985 sobre su vida? | Gavilán o paloma | El triste | Lo pasado, pasado | El príncipe
¿Qué diferencia de edades cuenta una de sus canciones? | 40 y 20 | 50 y 30 | 35 y 18 | 60 y 40
¿En qué telenovela fue Erasmo Padilla, el papá de Lety? | La fea más bella | Rubí | Rebelde | Amarte es mi pecado
¿Cómo se llama su hijo que también es cantante? | José Joel | José Julián | José Rómulo | José Manuel
¿Quién fue la mamá de José Joel y Marysol? | Anel Noreña | Sara Salazar | Lucía Méndez | Christian Bach
¿Cómo se llama su hija menor? | Sarita | Marysol | Anel | Lucía
¿En qué año murió? | 2019 | 2014 | 2016 | 2021
¿En qué estado de EE. UU. murió? | Florida | California | Texas | Nevada
¿A qué se dedicaba su papá? | Era tenor de ópera | Era torero | Era boxeador | Era mariachi

# Juan Gabriel
¿Cuál era su nombre real? | Alberto Aguilera Valadez | Juan Gabriel Aguilar Valdez | Gabriel Alberto Valadez Ruiz | Juan Alberto Aguirre Vázquez
¿En qué pueblo de Michoacán nació? | Parácuaro | Pátzcuaro | Uruapan | Tlalpujahua
¿Con qué ciudad se le identifica por su apodo? | Ciudad Juárez | Tijuana | Morelia | Acapulco
¿Cuál era su apodo? | El Divo de Juárez | El Príncipe de la Canción | El Sol de México | El Charro de Huentitán
¿Cuál fue su primer gran éxito, en 1971? | No tengo dinero | Querida | Hasta que te conocí | Amor eterno
¿Qué nombre artístico usó antes de Juan Gabriel? | Adán Luna | Juan Luna | Gabriel Sol | Alberto Cruz
¿En qué bar de Juárez empezó a cantar? | Noa Noa | El Patio | Kentucky | Tenampa
¿En qué prisión estuvo antes de ser famoso? | Lecumberri | Almoloya | Islas Marías | Puente Grande
¿Quién hizo famosa “Amor eterno” en los ochenta? | Rocío Dúrcal | Lola Beltrán | Lucha Villa | Daniela Romo
¿Para quién escribió originalmente “Así fue”? | Isabel Pantoja | Rocío Dúrcal | Daniela Romo | Lucha Villa
¿En qué año cantó por primera vez en Bellas Artes? | 1990 | 1980 | 1985 | 2000
¿En qué año murió? | 2016 | 2012 | 2014 | 2019
¿En qué ciudad murió? | Santa Mónica | Ciudad Juárez | Cancún | Las Vegas
¿Cómo se llamaba su última gira? | MéXXIco es todo | Volver volver | Querida gira | Bellas Artes tour
¿Cómo se llama la serie biográfica de 2016? | Hasta que te conocí | Querida | El Noa Noa | Amor eterno
¿Qué dijo cuando le preguntaron si era gay? | Lo que se ve no se pregunta | El que calla otorga | Cada quien su vida | Pregúntale a mi mamá
¿Qué banda grabó “Se me olvidó otra vez” en su Unplugged? | Maná | Café Tacvba | Caifanes | Molotov
¿Qué banda de rock grabó “Te lo pido por favor”? | Jaguares | El Tri | Maná | Zoé
¿De qué telenovela fue tema su canción del mismo nombre? | Abrázame muy fuerte | El privilegio de amar | La usurpadora | Cañaveral de pasiones
¿Cuál es su versión de “Have You Ever Seen the Rain”? | Gracias al sol | Lluvia de abril | Ya lo sé que tú te vas | Sol de verano
¿Cómo sigue: “Pero qué…”? | Necesidad | Casualidad | Felicidad | Soledad
¿En qué disco viene “Querida”? | Recuerdos, vol. II | El alma joven | Gracias por esperar | Pensamientos
¿En qué disco viene “Hasta que te conocí”? | Pensamientos | El alma joven | Recuerdos, vol. II | Gracias por esperar
¿Qué disco de 2015 reúne duetos con otros artistas? | Los Dúo | Pensamientos | El alma joven | Gracias por esperar
¿En honor a quién eligió el nombre “Juan”? | Su maestro Juan Contreras | Su abuelo | El papa Juan XXIII | El compositor Juan Záizar

# Luis Miguel
¿En dónde nació? | San Juan, Puerto Rico | Veracruz, México | Cádiz, España | Ciudad de México
¿Cómo se llama completo? | Luis Miguel Gallego Basteri | Luis Miguel Basteri Rey | Luis Miguel Sánchez Gallego | Luis Miguel García Basteri
¿Cuál es su apodo? | El Sol de México | El Príncipe de la Canción | El Divo de Juárez | El Potrillo
¿Cómo se hacía llamar su papá? | Luisito Rey | Luis Sol | Mickey Rey | Luisito Gallego
¿Cómo se llama su mamá? | Marcela Basteri | Aracely Arámbula | Michelle Salas | Stephanie Salas
¿Quién lo interpretó en la serie de Netflix? | Diego Boneta | Gael García Bernal | Christopher Uckermann | Alfonso Herrera
¿Cuál fue su primer disco? | Un sol | Decídete | Romance | Aries
¿En qué disco viene “La incondicional”? | Busca una mujer | 20 años | Aries | Soy como quiero ser
¿En qué disco viene “Ahora te puedes marchar”? | Soy como quiero ser | Busca una mujer | 20 años | Romance
¿En qué disco viene “Cuando calienta el sol”? | Soy como quiero ser | Aries | Nada es igual | Busca una mujer
¿En qué disco viene “Tengo todo excepto a ti”? | 20 años | Aries | Busca una mujer | Romance
¿En qué disco viene “Hasta que me olvides”? | Aries | Romance | 20 años | Nada es igual
¿En qué disco viene “Suave”? | Aries | Segundo romance | Nada es igual | 20 años
¿En qué disco viene “No sé tú”? | Romance | Segundo romance | Romances | Mis romances
¿En qué disco viene “La media vuelta”? | Segundo romance | Romance | Romances | México en la piel
¿En qué disco viene “Te necesito”? | 33 | Cómplices | Aries | Amarte es un placer
¿Quién compuso “No sé tú”? | Armando Manzanero | Juan Carlos Calderón | Juan Gabriel | Agustín Lara
¿Quién compuso “Te necesito”? | Juan Luis Guerra | Alejandro Sanz | Armando Manzanero | Ricardo Arjona
¿De qué canción es versión “Será que no me amas”? | Blame It on the Boogie | Billie Jean | September | Stayin' Alive
¿Qué canción de Eric Carmen es “Perdóname”? | All by Myself | Hungry Eyes | Without You | Hello
¿Con quién ganó su primer Grammy, con “Me gustas tal como eres”? | Sheena Easton | Gloria Estefan | Rocío Dúrcal | Lucero
¿Para qué película de Disney cantó “Sueña”? | El jorobado de Notre Dame | Hércules | Pocahontas | Aladdín
¿Con quién cantó “Come Fly with Me”? | Frank Sinatra | Tony Bennett | Michael Bublé | Plácido Domingo
¿En qué festival italiano quedó en segundo lugar en 1985? | San Remo | Viña del Mar | Benidorm | Umbria Jazz
¿Con quién actuó en la película “Fiebre de amor”? | Lucero | Thalía | Yuri | Daniela Romo

# Ricky Martin
¿En qué ciudad nació? | San Juan | Ponce | Miami | Santo Domingo
¿Cuál es su nombre real? | Enrique Martín Morales | Ricardo Martín Rosa | Enrique Ricardo Martínez | Ricardo Morales Martín
¿En qué grupo empezó de adolescente? | Menudo | Los Chicos | Magneto | Salserín
¿Para qué Mundial cantó “La copa de la vida”? | Francia 1998 | Estados Unidos 1994 | Corea-Japón 2002 | Alemania 2006
¿En qué año salió “Livin' la vida loca”? | 1999 | 1995 | 1997 | 2002
¿En qué disco viene “María”? | A medio vivir | Vuelve | Almas del silencio | Sound Loaded
¿En qué disco viene “La bomba”? | Vuelve | A medio vivir | Almas del silencio | Sound Loaded
¿En qué disco viene “She Bangs”? | Sound Loaded | Vuelve | Life | A medio vivir
¿En qué disco viene “Tal vez”? | Almas del silencio | Vuelve | A medio vivir | A quien quiera escuchar
¿En qué disco viene “Jaleo”? | Almas del silencio | Vuelve | Sound Loaded | A medio vivir
¿En qué disco viene “La mordidita”? | A quien quiera escuchar | Almas del silencio | Vuelve | Sound Loaded
¿En qué disco viene “Fuego de noche, nieve de día”? | A medio vivir | Vuelve | Life | Almas del silencio
¿Con quién canta “Nobody Wants to Be Lonely”? | Christina Aguilera | Madonna | Jennifer Lopez | Britney Spears
¿Con quién canta “Vente pa' ca”? | Maluma | J Balvin | Carlos Vives | Wisin
¿Con quién canta “Fiebre”? | Wisin y Yandel | Maluma | Daddy Yankee | Don Omar
¿Con quién canta “Lo mejor de mi vida eres tú”? | Natalia Jiménez | La Mari | Christina Aguilera | Laura Pausini
¿Con quién canta “La mordidita”? | Yotuel | Maluma | Pitbull | Wisin
¿En qué telenovela estadounidense fue Miguel Morez? | General Hospital | Days of Our Lives | The Bold and the Beautiful | Dallas
¿Qué personaje hizo en Broadway en “Evita”? | El Che | Juan Perón | Agustín Magaldi | Marius
¿Qué personaje hizo en “Los miserables”? | Marius | Jean Valjean | Javert | Enjolras
¿Cómo se titula su autobiografía? | Yo | Livin' | María | Vuelve
¿En qué serie fue Antonio D'Amico? | American Crime Story: Versace | Glee | Palm Royale | Pose
¿Cómo se llaman sus gemelos? | Matteo y Valentino | Marco y Luca | Renn y Lucía | Diego y Enrique
¿En qué telenovela mexicana actuó en los noventa? | Alcanzar una estrella II | Muchachitas | Quinceañera | Agujetas de color de rosa
¿A qué héroe de Disney dobló para Latinoamérica? | Hércules | Tarzán | Aladdín | Simba

# Nirvana
¿En qué ciudad se formó la banda? | Aberdeen | Seattle | Portland | Olympia
¿Quién era el bajista? | Krist Novoselic | Dave Grohl | Pat Smear | Chad Channing
¿Qué banda formó Dave Grohl después? | Foo Fighters | Audioslave | Pearl Jam | Soundgarden
¿Cuál fue su primer disco? | Bleach | Nevermind | In Utero | Incesticide
¿En qué año salió “Nevermind”? | 1991 | 1988 | 1993 | 1995
¿Qué persigue el bebé de la portada de “Nevermind”? | Un billete | Un pez | Un biberón | Una guitarra
¿Cuál fue su último disco de estudio? | In Utero | Nevermind | Bleach | Incesticide
¿En qué disco viene “Heart-Shaped Box”? | In Utero | Nevermind | Bleach | Incesticide
¿En qué disco viene “Rape Me”? | In Utero | Bleach | Nevermind | Incesticide
¿En qué disco viene “About a Girl”? | Bleach | Nevermind | In Utero | Incesticide
¿En qué disco viene “Come as You Are”? | Nevermind | Bleach | In Utero | Incesticide
¿En qué disco viene “Lithium”? | Nevermind | In Utero | Bleach | Incesticide
¿En qué disco viene “In Bloom”? | Nevermind | In Utero | Bleach | Incesticide
¿De quién es “The Man Who Sold the World”? | David Bowie | Lou Reed | Neil Young | Iggy Pop
¿De qué banda tocaron tres canciones en el Unplugged? | Meat Puppets | Pixies | Sonic Youth | The Vaselines
¿Quién produjo “Nevermind”? | Butch Vig | Steve Albini | Jack Endino | Rick Rubin
¿Quién produjo “In Utero”? | Steve Albini | Butch Vig | Jack Endino | Brendan O'Brien
¿Qué disquera independiente editó “Bleach”? | Sub Pop | SST | Epitaph | Dischord
¿Qué es “Teen Spirit” en la vida real? | Un desodorante | Un refresco | Una revista | Un perfume francés
¿A qué artista quitó “Nevermind” del número 1 en enero de 1992? | Michael Jackson | Madonna | U2 | Garth Brooks
¿Con quién se casó Kurt Cobain? | Courtney Love | Kathleen Hanna | Kim Gordon | Tobi Vail
¿Cómo se llama la hija de Kurt Cobain? | Frances Bean | Violet Jane | Courtney Jean | Penny Royal
¿Cuál era la banda de Courtney Love? | Hole | L7 | Bikini Kill | Babes in Toyland
¿Qué guitarrista se sumó a la banda en vivo en 1993? | Pat Smear | Jason Everman | Buzz Osborne | Chris Shiflett
¿De qué banda es la original “Love Buzz”? | Shocking Blue | The Kinks | The Vaselines | The Stooges

# El Haragán y Compañía
¿De qué ciudad son? | Ciudad de México | Monterrey | Guadalajara | Tijuana
¿Cómo se llama el vocalista y fundador? | Luis Álvarez | Charlie Montana | Alex Lora | Rockdrigo González
¿En qué año se fundó el grupo? | 1989 | 1979 | 1984 | 1997
¿Cuál fue su primer disco? | Valedores juveniles | Rock que se comparte | En el corazón no hay nada | Toquedkeda
¿En qué año salió “Valedores juveniles”? | 1990 | 1985 | 1995 | 1998
¿Dónde tocaba Luis Álvarez sus canciones en los ochenta? | En el transporte público | En bodas | En una iglesia | En un crucero
¿De dónde salió el apodo “El Haragán”? | De una canción suya | De su papá | De un maestro | De una película
¿En qué disco viene “Mi muñequita sintética”? | Valedores juveniles | Rock que se comparte | Toquedkeda | En algún lugar en el cielo
¿En qué disco viene “Él no lo mató”? | Valedores juveniles | En el corazón no hay nada | Rock que se comparte | Toquedkeda
¿En qué disco viene “No estoy muerto”? | Valedores juveniles | Toquedkeda | En algún lugar en el cielo | Rock que se comparte
¿En qué disco viene “Juan el descuartizador”? | Valedores juveniles | En el corazón no hay nada | Toquedkeda | En algún lugar en el cielo
¿En qué disco viene “A esa gran velocidad”, versión original? | Valedores juveniles | Rock que se comparte | En el corazón no hay nada | Toquedkeda
¿En qué disco viene “Muchachito”? | Rock que se comparte | Valedores juveniles | Toquedkeda | En algún lugar en el cielo
¿En qué disco viene “Mujer de hotel”? | En el corazón no hay nada | Valedores juveniles | Rock que se comparte | Toquedkeda
¿En qué disco viene “Alma de negro”? | En algún lugar en el cielo | Valedores juveniles | Rock que se comparte | En el corazón no hay nada
¿En qué disco viene “Purgante de amor”? | A capella, vol. II | Valedores juveniles | Toquedkeda | Rock que se comparte
¿En qué disco viene “Morir de noche”? | A capella, vol. I | Valedores juveniles | Toquedkeda | En el corazón no hay nada
¿Cómo sigue el título: “La perra…”? | Brava | Flaca | Negra | Vida
¿Qué disco grabó en 2005 con músicos de Santa Sabina? | Toquedkeda | Ánimas | Volviendo a casa | Raíces
¿Quién canta con ellos la versión 2019 de “Muñequita sintética”? | Rubén Albarrán | Saúl Hernández | León Larregui | Roco Pachukote
¿Quién canta con ellos la versión 2020 de “Él no lo mató”? | Alex Lora | Rubén Albarrán | Charlie Montana | Saúl Hernández
¿Quién canta con ellos la versión 2020 de “Purgante de amor”? | Juanchi Baleirón | Vicentico | Andrés Calamaro | Fito Páez
¿En qué documental apareció Luis Álvarez? | Hecho en México | Rompan todo | Presunto culpable | Cuates de Australia
¿Con qué banda argentina compartió gira por Estados Unidos en 2024? | Rata Blanca | Los Auténticos Decadentes | Enanitos Verdes | Babasónicos
¿Con qué corriente se identifica al grupo? | Rock urbano | Rock progresivo | Ska | Surf

# Morat
¿De qué ciudad son? | Bogotá | Medellín | Cali | Cartagena
¿Cuál de ellos NO es integrante de Morat? | Andrés Cepeda | Juan Pablo Isaza | Juan Pablo Villamil | Simón Vargas
¿Quiénes son hermanos en la banda? | Simón y Martín | Isaza y Villamil | Isaza y Martín | Villamil y Simón
¿Qué toca Simón Vargas? | Bajo | Batería | Teclados | Saxofón
¿Qué toca Martín Vargas? | Batería | Bajo | Banjo | Violín
¿Qué instrumento poco común en el pop distingue a sus primeras canciones? | Banjo | Arpa | Gaita | Acordeón
¿Con quién cantan “Mi nuevo vicio”? | Paulina Rubio | Aitana | Danna | Thalía
¿Con quién cantan “Besos en guerra”? | Juanes | Carlos Vives | Fonseca | Sebastián Yatra
¿Con quién cantan “Presiento”? | Aitana | Danna | Lola Índigo | Ana Mena
¿Con quién cantan “Idiota”? | Danna | Aitana | Belinda | Paulina Rubio
¿Con quién cantan “Bajo la mesa”? | Sebastián Yatra | Juanes | Camilo | Reik
¿Con quién cantan “Salir con vida”? | Feid | Maluma | Duki | Manuel Turizo
¿Con quién cantan “París”? | Duki | Feid | Tiago PZK | Paulo Londra
¿Con quién cantan “Yo contigo, tú conmigo”? | Álvaro Soler | Juanes | Pablo Alborán | David Bisbal
¿Para qué película es “Yo contigo, tú conmigo”? | Mi villano favorito 3 | Coco | Trolls | Sing
¿Cuál fue su primer disco? | Sobre el amor y sus efectos secundarios | Balas perdidas | ¿A dónde vamos? | Si ayer fuera hoy
¿En qué disco viene “Cómo te atreves”? | Sobre el amor y sus efectos secundarios | Balas perdidas | ¿A dónde vamos? | Si ayer fuera hoy
¿En qué disco viene “Cuando nadie ve”? | Balas perdidas | ¿A dónde vamos? | Si ayer fuera hoy | Ya es mañana
¿En qué disco viene “No se va”? | Balas perdidas | Sobre el amor y sus efectos secundarios | Si ayer fuera hoy | Ya es mañana
¿Qué grupo texano hizo famosa su versión de “No se va”? | Grupo Frontera | Intocable | Grupo Firme | Siggno
¿En qué disco viene “No termino”? | ¿A dónde vamos? | Balas perdidas | Si ayer fuera hoy | Ya es mañana
¿En qué disco viene “506”? | Si ayer fuera hoy | Balas perdidas | ¿A dónde vamos? | Ya es mañana
¿Cómo sigue: “Las cometas siempre vuelan en…”? | Agosto | Abril | Enero | Octubre
¿En qué disco viene “Faltas tú”? | Ya es mañana | Balas perdidas | ¿A dónde vamos? | Si ayer fuera hoy
¿En qué año salió “Balas perdidas”? | 2018 | 2014 | 2016 | 2021

# Selena Quintanilla
¿En qué estado de EE. UU. nació? | Texas | California | Arizona | Nuevo México
¿Con qué ciudad se le identifica y ahí tiene su estatua? | Corpus Christi | San Antonio | Houston | El Paso
¿Cómo se llamaba su banda? | Los Dinos | Los Tigres | Los Bukis | La Mafia
¿Cómo se llama su papá? | Abraham | Ramón | Roberto | Ricardo
¿Cómo se llama su hermano, productor y bajista? | A. B. | Chris | Pete | Ricky
¿Qué tocaba su hermana Suzette? | Batería | Bajo | Teclados | Guitarra
¿Con quién se casó? | Chris Pérez | Pete Astudillo | Ricky Vela | Álvaro Torres
¿Quién la interpretó en la película de 1997? | Jennifer Lopez | Salma Hayek | Eva Longoria | Jessica Alba
¿Quién la interpreta en la serie de Netflix? | Christian Serratos | Jenna Ortega | Jennifer Lopez | Maya Zapata
¿En qué disco viene “Como la flor”? | Entre a mi mundo | Amor prohibido | Selena | Ven conmigo
¿En qué disco viene “La carcacha”? | Entre a mi mundo | Amor prohibido | Ven conmigo | Dreaming of You
¿En qué disco viene “Bidi bidi bom bom”? | Amor prohibido | Entre a mi mundo | Ven conmigo | Selena
¿En qué disco viene “Si una vez”? | Amor prohibido | Entre a mi mundo | Dreaming of You | Ven conmigo
¿En qué disco viene “No me queda más”? | Amor prohibido | Entre a mi mundo | Ven conmigo | Selena
¿En qué disco viene “I Could Fall in Love”? | Dreaming of You | Amor prohibido | Entre a mi mundo | Ven conmigo
¿En qué año salió “Amor prohibido”? | 1994 | 1990 | 1992 | 1996
¿Con qué disco ganó el Grammy? | Live! | Amor prohibido | Dreaming of You | Entre a mi mundo
¿De qué banda es la canción original de “Fotos y recuerdos”? | The Pretenders | Blondie | The Cure | The Police
¿Con quién canta “Buenos amigos”? | Álvaro Torres | Marco Antonio Solís | Emilio Navaira | Juan Gabriel
¿Con quién canta “Donde quiera que estés”? | Barrio Boyzz | Kumbia Kings | Menudo | Magneto
¿Quién compuso “No me queda más”? | Ricky Vela | Pete Astudillo | Juan Gabriel | Marco Antonio Solís
¿Cómo se llamaba su tienda de ropa? | Selena Etc. | Casa Selena | La Flor | Quintanilla Style
¿De qué color era su famoso traje del Astrodome de Houston? | Morado | Rojo | Blanco | Dorado
¿En qué número de departamento vive “El chico”? | 512 | 305 | 210 | 713
¿Cómo se llamaba el restaurante de su papá? | Papa Gayo's | Los Dinos | El Mariachi | La Carcacha
`;

const artistas = [];
for (const linea of TEXTO.split('\n').map((l) => l.trim()).filter(Boolean)) {
  if (linea.startsWith('# ')) { artistas.push({ id: artistas.length, nombre: linea.slice(2), preguntas: [] }); continue; }
  const [texto, buena, ...malas] = linea.split(' | ');
  artistas.at(-1).preguntas.push({ texto, buena, malas });
}
module.exports = artistas;
