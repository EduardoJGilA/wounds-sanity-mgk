// Default tables (Spanish, from the GM sheet). Generated; edit the RollTables in Foundry, not this file.
export const DATA = {
 "injury": {
  "thunder": {
   "name": "Trueno",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "He tenido migrañas peores",
     "text": "Zumbido en la cabeza. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Ruido menor",
     "text": "Oyes un pitido constante: desventaja en pruebas de SAB que dependan del oído.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Ruido mayor",
     "text": "El pitido te desorienta: desventaja en pruebas y salvaciones de SAB que dependan del oído; si fallas una salvación de SAB, el mareo te tira y caes propenso.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Dolor de cabeza",
     "text": "La onda de choque te dejó la cabeza martilleando: desventaja en pruebas y salvaciones de SAB. Si recibes daño contundente, de fuerza o psíquico, quedas aturdido hasta el final de tu siguiente turno.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Visión doble",
     "text": "El oído interno está dañado y pierdes el equilibrio: desventaja en salvaciones de DES. Al usar Correr o moverte más de 25 pies, salvación de DES CD 10 o caes propenso.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Sordera parcial",
     "text": "Tímpanos dañados: desventaja en pruebas que dependan del oído (la Percepción pasiva baja a criterio del DM). Ventaja contra hechizos y encantamientos que requieran oír. Excepción: solo se cura con magia.",
     "tags": "[Cura: Grave]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Sordera",
     "text": "Tímpanos destrozados: quedas ensordecido; fallas toda prueba que dependa del oído. Ningún hechizo o encantamiento que requiera oír te afecta. Excepción: solo se cura con magia.",
     "tags": "[Cura: Grave] [Estados: ensordecido]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Conmoción cerebral grave",
     "text": "El golpe sacudió tu cerebro. Desventaja en la salvación de muerte. Ya estable: desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y si recibes daño contundente, de fuerza o psíquico quedas aturdido hasta el final de tu siguiente turno.",
     "tags": "[Cura: Crítica]"
    }
   ],
   "notes": []
  },
  "radiant": {
   "name": "Radiante",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Piel rojiza",
     "text": "La luz te quemó la piel. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Náuseas",
     "text": "La luz te revolvió por dentro: Tu estómago no aguanta: cada vez que comes o viajas en un vehículo, salvación de CON CD 15. Dura 1d6 días. Además, desventaja en salvaciones de CON.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Neuralgia menor",
     "text": "El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 10; si fallas, pierdes la acción y no puedes usar reacciones.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Visión doble o borrosa",
     "text": "El destello te dañó la vista: desventaja en pruebas y acciones que dependan de la vista, y los ataques contra ti tienen ventaja.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Neuralgia mayor",
     "text": "El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 15; si fallas, pierdes la acción y no puedes usar reacciones.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Dolor de cabeza y confusión",
     "text": "Neuralgia mayor, quedas confundido y desventaja en salvaciones de INT.",
     "tags": "[Cura: Grave]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Ceguera parcial",
     "text": "Retinas quemadas: ganas Sensibilidad a la luz del sol (desventaja en ataques y en Percepción con la vista bajo luz solar). 1 en 1d10: es permanente; si no, dura 4d12 horas. Si ya tenías ceguera parcial o sensibilidad a la luz por tu raza, pasas a Ceguera total.",
     "tags": "[Cura: Grave] [Duración: 4d12 horas]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Ceguera total",
     "text": "Quedas cegado. 1 en 1d20: es permanente; si no, dura 1d12 horas y después pasas a Ceguera parcial durante 1d4 días (al acabar, otro 1 en 1d20 la vuelve permanente).",
     "tags": "[Cura: Crítica] [Estados: cegado] [Duración: 1d12 horas]"
    }
   ],
   "notes": [
    "Ceguera permanente: Cura Permanente (magia regenerativa o prótesis mágica)."
   ]
  },
  "psychic": {
   "name": "Psíquico",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "He tenido migrañas peores",
     "text": "Te arde la cabeza. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Dolor aturdidor",
     "text": "Quedas aturdido 2d6 rondas, aunque te curen. Si alguien intenta despertarte, salvación de CON CD 15 para salir antes.",
     "tags": "[Cura: —] [Estados: aturdido] [Duración: 2d6 rondas]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Mente débil",
     "text": "Te cuesta pensar y relacionarte: desventaja en pruebas de INT y CAR. Sin magia: 1d6 días de descanso.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Dolores de cabeza menores",
     "text": "Un dolor sordo constante: desventaja en pruebas de SAB e INT.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Tartamudo",
     "text": "Te cuesta hablar: cada vez que quieras decir algo o lanzar un hechizo con componente verbal, salvación de SAB CD 15.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Amnesia parcial",
     "text": "Sabes quién eres y actúas por instinto, pero no recuerdas a nadie ni nada de los últimos 1d6 años. Cada 1d4 horas, salvación de INT CD 15 para recordar.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Amnesia total",
     "text": "Olvidas todo de ti (también tus capacidades) y a quien conocías antes de caer. Cada hora, salvación de INT CD 15 con desventaja para recordar.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Conmoción cerebral grave",
     "text": "El golpe sacudió tu cerebro. Desventaja en la salvación de muerte. Ya estable: desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y si recibes daño contundente, de fuerza o psíquico quedas aturdido hasta el final de tu siguiente turno.",
     "tags": "[Cura: Crítica]"
    }
   ],
   "notes": []
  },
  "poison": {
   "name": "Veneno",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Sintomático",
     "text": "Sudor frío y mareo. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Náuseas menores",
     "text": "Tu estómago no aguanta: cada vez que comes o viajas en un vehículo, salvación de CON CD 10. Dura 1d6 días.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Náuseas",
     "text": "Tu estómago no aguanta: cada vez que comes o viajas en un vehículo, salvación de CON CD 15. Dura 1d6 días. Además, desventaja en salvaciones de CON.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Fiebre y escalofríos",
     "text": "La fiebre te consume: desventaja en pruebas y salvaciones de FUE y en ataques con FUE.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Visión doble o borrosa",
     "text": "El veneno te nubla la vista: desventaja en pruebas y acciones que dependan de la vista, y los ataques contra ti tienen ventaja.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Dolor abdominal",
     "text": "Quedas envenenado y vulnerable al daño de veneno.",
     "tags": "[Cura: Media] [Estados: envenenado]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Dolor de cabeza y confusión",
     "text": "Quedas envenenado y confundido, y desventaja en salvaciones de INT.",
     "tags": "[Cura: Grave] [Estados: envenenado]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Convulsiones",
     "text": "Desventaja en la salvación de muerte. Si te estabilizas, quedas envenenado, confundido y paralizado. Sin magia: kit de herbolario (Medicina CD 17) y 3d4 días; cada tratamiento posterior con kit de herbolario (CD 15) reduce 1d4 días.",
     "tags": "[Cura: Crítica] [Estados: envenenado, paralizado]"
    }
   ],
   "notes": []
  },
  "lightning": {
   "name": "Relámpago",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Fuck the Guard",
     "text": "Sigues en pie de pura rabia. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Quemaduras repentinas",
     "text": "Quemaduras superficiales. Si llevas arma o armadura metálica, quedas cargado: quien te toque recibe 1d8 de daño de relámpago.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Espasmos musculares",
     "text": "Los músculos se te contraen solos: desventaja en pruebas y salvaciones de DES. Sin magia: 1d6 horas de descanso.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Daño muscular",
     "text": "Músculos quemados por dentro: desventaja en pruebas y salvaciones de FUE y no puedes usar reacciones. Sin magia: 1d12 horas de descanso.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Lesiones cardíacas",
     "text": "El corazón quedó tocado: ganas 1 nivel de agotamiento que no se quita por medios normales. Si fallas una salvación contra miedo, ganas otro nivel (este sí se quita normal). Excepción: Calmar emociones lo cura en 1d4 horas.",
     "tags": "[Cura: Grave] [Agotamiento: 1] [Hechizo: calm-emotions, calmar-emociones]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "¡Mira cómo brilla!",
     "text": "La descarga te prende: tira 2d6 en la tabla de Fuego (2d4 si llevas armadura metálica).",
     "tags": "[Tabla: injury.fire 2d6]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Shock eléctrico",
     "text": "Sufres a la vez Espasmos musculares, Daño muscular y Lesiones cardíacas. Además, salvación de CON CD 15 con desventaja o quedas aturdido. Sin magia: 1d10 días de descanso.",
     "tags": "[Cura: Grave]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Daño neural grave",
     "text": "Desventaja en la salvación de muerte. Ya estable: quedas paralizado, desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y vulnerable al daño de relámpago, trueno y psíquico.",
     "tags": "[Cura: Crítica] [Estados: paralizado]"
    }
   ],
   "notes": []
  },
  "fire": {
   "name": "Fuego",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Piel rojiza",
     "text": "Quemadura superficial. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Quemadura de primer grado",
     "text": "La piel enrojecida y adolorida te hace torpe: desventaja en pruebas y salvaciones de DES. Al tratarla, 1 en 1d12 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d12]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Neuralgia menor",
     "text": "El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 10; si fallas, pierdes la acción y no puedes usar reacciones.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Quemadura parcial de segundo grado",
     "text": "Ampollas y piel abierta: efectos de primer grado y vulnerable al daño cortante y perforante.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Neuralgia mayor",
     "text": "El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar, moverte o lanzar un hechizo, salvación de CON CD 15; si fallas, pierdes la acción y no puedes usar reacciones.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Quemadura profunda de segundo grado",
     "text": "La quemadura llega a capas profundas: efectos de primer grado y vulnerable al daño radiante y de fuego. Al tratarla, 1 en 1d8 deja cicatriz horrible.",
     "tags": "[Cura: Grave] [Cicatriz horrible: 1d8]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Quemadura de tercer grado",
     "text": "Carne carbonizada: efectos de segundo grado profundo. Riesgo de miembro (1 en 1d12). Al tratarla, 1 en 1d4 deja cicatriz horrible. Armadura metálica: 1 en 1d4, desgaste 2.",
     "tags": "[Cura: Grave] [Miembro: 1d12] [Cicatriz horrible: 1d4]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Quemadura de cuarto grado",
     "text": "Quemadura hasta el músculo y el hueso: efectos de segundo grado profundo y Neuralgia mayor, y quedas paralizado. Riesgo de miembro (1 en 1d4). Cicatriz horrible segura. Armadura metálica: 1 en 1d4, desgaste 3. 1 en 1d20 quedas ciego (Ceguera).",
     "tags": "[Cura: Crítica] [Miembro: 1d4] [Cicatriz horrible: segura] [Estados: paralizado]"
    }
   ],
   "notes": []
  },
  "necrotic": {
   "name": "Necrótico",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Frío antinatural",
     "text": "Un frío que no es de este mundo te recorre. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Inflamación",
     "text": "Músculos inflamados: desventaja en pruebas de FUE.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Venas inflamadas",
     "text": "La piel muestra venas negras e hinchadas: desventaja en pruebas y salvaciones de CAR. Al terminar un descanso largo, salvación de CON CD 10; si fallas, no recuperas Dados de Golpe en ese descanso.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Necrosis menor",
     "text": "La carne muere en vida: al actuar en combate, salvación de CON CD 10; si fallas, quedas incapacitado hasta el inicio de tu siguiente turno. Toda curación que recibes se reduce a la mitad. Excepción: el hechizo que la quite no cura PG.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Peste negra",
     "text": "Contraes la Peste de las cloacas (Sewer Plague, DMG).",
     "tags": "[Cura: Media] [Enfermedad]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Necrosis media",
     "text": "Necrosis menor con CD 15 y quedas envenenado. Riesgo de miembro (1 en 1d20). Excepción: el hechizo que la quite no cura PG.",
     "tags": "[Cura: Media] [Miembro: 1d20] [Estados: envenenado]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Necrosis mayor",
     "text": "Necrosis media, 1 nivel de agotamiento y tus PG máximos bajan 1d4 + mod. de CON. Riesgo de miembro (1 en 1d8). Excepción: el hechizo que la quite no cura PG.",
     "tags": "[Cura: Grave] [Miembro: 1d8] [Estados: envenenado] [Agotamiento: 1]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Necrosis grave",
     "text": "Desventaja en las salvaciones de muerte; solo te estabiliza la magia curativa. Necrosis mayor y quedas paralizado. Riesgo de miembro (1 en 1d4).",
     "tags": "[Cura: Crítica] [Miembro: 1d4] [Estados: envenenado, paralizado]"
    }
   ],
   "notes": []
  },
  "cold": {
   "name": "Frío",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Estrés por frío",
     "text": "Tiemblas sin parar. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Hipotermia leve",
     "text": "Dedos entumecidos: desventaja en ataques y hechizos a distancia. Excepción: se cura calentándote junto a una fuente de calor 1d10 minutos.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Neuralgia menor",
     "text": "El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar en combate, salvación de CON CD 10; si fallas, pierdes la acción y no puedes usar reacciones.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Hipotermia menor",
     "text": "El frío te cala: desventaja en ataques y hechizos, te cuesta concentrarte y eres vulnerable al daño de frío. Excepción: se cura con un descanso corto junto a una fuente de calor.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Neuralgia mayor",
     "text": "El daño alcanzó tus nervios y el cuerpo no responde bien: al actuar en combate, salvación de CON CD 15; si fallas, pierdes la acción y no puedes usar reacciones..",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Hipotermia media",
     "text": "Hipotermia menor y 1 nivel de agotamiento. Salvación de CON CD 15 al lanzar hechizos. Cada hora sin una fuente de calor, salvación de CON CD 15 o ganas 1 nivel de agotamiento. Excepción: se cura con un descanso largo junto a una fuente de calor.",
     "tags": "[Cura: Grave] [Agotamiento: 1]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Congelamiento",
     "text": "Hipotermia media. Riesgo de miembro (1 en 1d8). Sin magia: descanso largo junto al calor y kit de médico (Medicina CD 15).",
     "tags": "[Cura: Media] [Miembro: 1d8] [Agotamiento: 1]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Hipotermia severa",
     "text": "Desventaja en la salvación de muerte. Congelamiento con riesgo de miembro 1 en 1d4 y quedas incapacitado. Sin magia: descanso largo junto al calor y dos usos del kit de médico (Medicina CD 15).",
     "tags": "[Cura: Grave] [Agotamiento: 1] [Estados: incapacitado]"
    }
   ],
   "notes": []
  },
  "acid": {
   "name": "Ácido",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Piel rojiza",
     "text": "Salpicadura superficial. Duele, pero no limita. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Quemadura corrosiva leve",
     "text": "Piel adolorida: desventaja en pruebas y salvaciones de DES. Al tratarla, 1 en 1d12 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d12]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Quemadura corrosiva menor",
     "text": "Corrosión leve y vulnerable al daño cortante y perforante. Al tratarla, 1 en 1d6 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d6]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Quemadura corrosiva media",
     "text": "Corrosión menor; para actuar, salvación de CON CD 10 o quedas incapacitado. Al tratarla, 1 en 1d8 deja cicatriz horrible. 1 en 1d10, desgaste 1.",
     "tags": "[Cura: Media] [Cicatriz horrible: 1d8]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Quemadura corrosiva mayor",
     "text": "Corrosión media con CD 15. Al tratarla, 1 en 1d4 deja cicatriz horrible. 1 en 1d8, desgaste 2. 1 en 1d20, Ceguera.",
     "tags": "[Cura: Grave] [Cicatriz horrible: 1d4]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Efecto sistémico menor",
     "text": "Corrosión mayor, 1 nivel de agotamiento y vulnerable al daño cortante y perforante. Al tratarla, 1 en 1d4 deja cicatriz horrible. 1 en 1d6, desgaste 2. 1 en 1d20, Ceguera.",
     "tags": "[Cura: Grave] [Cicatriz horrible: 1d4] [Agotamiento: 1]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Efecto sistémico medio",
     "text": "Efecto sistémico menor; para lanzar hechizos, salvación de CON CD 15, y no puedes concentrarte. Cicatriz horrible segura. 1 en 1d4, desgaste 3. Quedas cegado 1d10 horas; 1 en 1d20, la ceguera es permanente.",
     "tags": "[Cura: Crítica] [Cicatriz horrible: segura] [Agotamiento: 1] [Estados: cegado]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Efecto sistémico mayor",
     "text": "Desventaja en las salvaciones de muerte. Si te estabilizas: efecto sistémico medio y quedas apresado (restringido). Cicatriz horrible segura. 1 en 1d4, desgaste 4. Quedas cegado 2d10 horas; 1 en 1d10, la ceguera es permanente.",
     "tags": "[Cura: Crítica] [Cicatriz horrible: segura] [Agotamiento: 1] [Estados: cegado, apresado]"
    }
   ],
   "notes": [
    "En el ácido, el desgaste afecta a armadura y armas: resta a la CA o al ataque/daño del objeto hasta repararlo."
   ]
  },
  "piercing": {
   "name": "Perforante",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Rasguño",
     "text": "Duele, sin más; una prueba de Medicina lo arregla. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Perforación leve",
     "text": "La herida te tira al moverte rápido: no puedes usar reacciones. Sin magia: Medicina CD 15 o 1d8 días de descanso.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Perforación menor",
     "text": "Usar una reacción te abre la herida y recibes 1d4 de daño; te cuesta mantener la concentración (CD 10). Al tratarla, 1 en 1d10 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d10]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Perforación media",
     "text": "Usar una acción adicional te hace 1d4 + tu bono de competencia de daño. Sin magia: kit de médico (Medicina CD 15) y 1d4 días. Al tratarla, 1 en 1d8 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d8]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Perforación mayor",
     "text": "Usar una acción adicional o atacar te hace 1d6 + la mitad de tu nivel de daño. Sin magia: kit de médico (Medicina CD 10) y 1d8 días. Al tratarla, 1 en 1d4 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d4]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Perforación grave",
     "text": "Al actuar en combate, salvación de CON CD 10 o quedas incapacitado; desventaja en pruebas de DES. Sin magia: dos usos del kit de médico (CD 15) y 1d6 días. Al tratarla, 1 en 1d6 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d6]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Perforación extenuante",
     "text": "Perforación grave con CD 15. Al moverte más de 20 pies, salvación de CON CD 10 o ganas 1 nivel de agotamiento. Sin magia: dos usos del kit (CD 15) y 1d10 días. Al tratarla, siempre deja cicatriz; 1 en 1d4 es horrible.",
     "tags": "[Cura: Grave] [Cicatriz: segura] [Cicatriz horrible: 1d4]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Perforación letal",
     "text": "Desventaja en las salvaciones de muerte. Perforación extenuante. 1 en 1d4: la herida es en el rostro (cicatriz horrible y 1 en 1d4 pierdes un ojo); si no, 1 en 1d4 deja cicatriz horrible.",
     "tags": "[Cura: Crítica] [Cicatriz horrible: 1d4]"
    }
   ],
   "notes": [
    "Ojo perdido: desventaja en Percepción con la vista; si es el ojo dominante, también en ataques a distancia. Cura Permanente."
   ]
  },
  "bludgeoning": {
   "name": "Contundente / Fuerza",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Nariz rota",
     "text": "Duele, sin más; una prueba de Medicina la arregla. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Conmoción menor",
     "text": "Aturdimiento leve: desventaja en pruebas de INT y para mantener la concentración (CD 10). Sin magia: kit de médico (Medicina CD 15) o 1d4 días.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Conmoción mayor",
     "text": "Desventaja en pruebas de INT y SAB y en salvaciones para mantener la concentración (CD 15). Sin magia: kit de médico (Medicina CD 15) o 2d4 días.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Brazo roto",
     "text": "No puedes usar objetos a dos manos y solo sostienes uno. Sin magia: kit de médico (Medicina CD 10) y 2d10 días; durante esa curación, 1 en 1d20 hay que amputar (Cura Permanente, o Regenerar/Sanar).",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Pierna rota",
     "text": "Al moverte más de la mitad de tu velocidad sin ayuda, salvación de DES CD 15 con desventaja o caes propenso (CD 10 si te la entablillan con kit). Sin magia: kit de médico (Medicina CD 10) y 2d10 días; 1 en 1d20 hay que amputar.",
     "tags": "[Cura: Media]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Costillas rotas",
     "text": "Desventaja en pruebas y salvaciones de FUE. Al atacar, salvación de CON CD 10; si fallas, pierdes la acción y recibes 1d4 + tu bono de competencia de daño. Sin magia: dos usos del kit (CD 15) y 2d10 días.",
     "tags": "[Cura: Grave]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Daños internos",
     "text": "Costillas rotas con CD 15; si fallas, recibes 1d6 + tu bono de competencia y pierdes la reacción ese turno. Sin magia: tres usos del kit (CD 15) y 3d10 días.",
     "tags": "[Cura: Crítica]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Conmoción cerebral grave",
     "text": "El golpe sacudió tu cerebro. Desventaja en la salvación de muerte. Ya estable: desventaja en pruebas de INT, SAB y CAR, fallo automático en salvaciones de INT y SAB, y si recibes daño contundente, de fuerza o psíquico quedas aturdido hasta el final de tu siguiente turno.",
     "tags": "[Cura: Crítica]"
    }
   ],
   "notes": []
  },
  "slashing": {
   "name": "Cortante",
   "rows": [
    {
     "range": [
      20,
      20
     ],
     "name": "Rasguño",
     "text": "Duele, sin más; una prueba de Medicina lo arregla. Ventaja en la salvación de muerte; con éxito te estabilizas a 1 PG.",
     "tags": null
    },
    {
     "range": [
      17,
      19
     ],
     "name": "Corte leve",
     "text": "Usar Correr te abre el corte: 1d4 de daño. Sin magia: Medicina CD 15 o 1d8 días.",
     "tags": "[Cura: Leve]"
    },
    {
     "range": [
      14,
      16
     ],
     "name": "Corte menor",
     "text": "Usar una reacción o hacer una prueba de DES te hace 1d4 de daño; te cuesta mantener la concentración (CD 10). Sin magia: kit de médico (CD 15) y 1d4 horas. Al tratarlo, 1 en 1d10 deja cicatriz.",
     "tags": "[Cura: Media] [Cicatriz: 1d10]"
    },
    {
     "range": [
      11,
      13
     ],
     "name": "Corte medio",
     "text": "Usar una acción adicional o hacer una prueba de DES te hace 1d4 + tu bono de competencia de daño. Sin magia: kit (CD 15) y 2d4 horas. Al tratarlo, 1 en 1d4 deja cicatriz. Excepción: el hechizo que lo quite no cura PG.",
     "tags": "[Cura: Leve] [Cicatriz: 1d4]"
    },
    {
     "range": [
      8,
      10
     ],
     "name": "Corte mayor",
     "text": "Al actuar en combate, salvación de CON CD 10 o quedas incapacitado; desventaja en pruebas de DES y hacerlas te causa 1d4. Sin magia: kit (CD 15) y 1d4 días. Al tratarlo, 1 en 1d20 deja cicatriz horrible. Excepción: el hechizo no cura PG.",
     "tags": "[Cura: Media] [Cicatriz horrible: 1d20]"
    },
    {
     "range": [
      5,
      7
     ],
     "name": "Corte grave",
     "text": "Corte mayor con CD 15. Riesgo de miembro (1 en 1d20). Sin magia: dos usos del kit (CD 15) y 1d10 días. Al tratarlo, 1 en 1d12 cicatriz horrible. Excepción: el hechizo no cura PG.",
     "tags": "[Cura: Grave] [Miembro: 1d20] [Cicatriz horrible: 1d12]"
    },
    {
     "range": [
      2,
      4
     ],
     "name": "Corte profundo",
     "text": "Corte grave; al moverte más de 20 pies, salvación de CON CD 15 o caes propenso. Riesgo de miembro (1 en 1d10). Sin magia: tres usos del kit (CD 15) y 2d10 días. Al tratarlo, 1 en 1d8 cicatriz horrible. Excepción: el hechizo no cura PG.",
     "tags": "[Cura: Crítica] [Miembro: 1d10] [Cicatriz horrible: 1d8]"
    },
    {
     "range": [
      1,
      1
     ],
     "name": "Corte letal",
     "text": "Desventaja en la salvación de muerte. Corte profundo con CD 20. Riesgo de miembro (1 en 1d4). Al tratarlo, cicatriz horrible segura.",
     "tags": "[Cura: Crítica] [Miembro: 1d4] [Cicatriz horrible: segura]"
    }
   ],
   "notes": []
  }
 },
 "phobias": {
  "name": "Fobias",
  "formula": "1d20",
  "rows": [
   {
    "range": [
     1,
     1
    ],
    "name": "Hemofobia",
    "text": "Teme a: La sangre"
   },
   {
    "range": [
     2,
     2
    ],
    "name": "Necrofobia",
    "text": "Teme a: Los cadáveres y los no muertos"
   },
   {
    "range": [
     3,
     3
    ],
    "name": "Nictofobia",
    "text": "Teme a: La oscuridad"
   },
   {
    "range": [
     4,
     4
    ],
    "name": "Pirofobia",
    "text": "Teme a: El fuego"
   },
   {
    "range": [
     5,
     5
    ],
    "name": "Acrofobia",
    "text": "Teme a: Las alturas"
   },
   {
    "range": [
     6,
     6
    ],
    "name": "Aracnofobia",
    "text": "Teme a: Las arañas e insectos grandes"
   },
   {
    "range": [
     7,
     7
    ],
    "name": "Claustrofobia",
    "text": "Teme a: Los espacios cerrados"
   },
   {
    "range": [
     8,
     8
    ],
    "name": "Talasofobia",
    "text": "Teme a: El agua profunda y el mar"
   },
   {
    "range": [
     9,
     9
    ],
    "name": "Eisoptrofobia",
    "text": "Teme a: Los espejos y los reflejos"
   },
   {
    "range": [
     10,
     10
    ],
    "name": "Xenofobia",
    "text": "Teme a: Los extraños y otras razas"
   },
   {
    "range": [
     11,
     11
    ],
    "name": "Belonefobia",
    "text": "Teme a: Las agujas y las inyecciones de maná"
   },
   {
    "range": [
     12,
     12
    ],
    "name": "Fobia a las Fugas",
    "text": "Teme a: Perder el maná propio (Fugas de Maná)"
   },
   {
    "range": [
     13,
     13
    ],
    "name": "Hemofagofobia",
    "text": "Teme a: Los vampiros y ser mordido"
   },
   {
    "range": [
     14,
     14
    ],
    "name": "Draconofobia",
    "text": "Teme a: Los dragones y las criaturas escamosas grandes"
   },
   {
    "range": [
     15,
     15
    ],
    "name": "Teratofobia",
    "text": "Teme a: Las aberraciones y criaturas deformes"
   },
   {
    "range": [
     16,
     16
    ],
    "name": "Demonofobia",
    "text": "Teme a: Los demonios, pactos y símbolos infernales"
   },
   {
    "range": [
     17,
     17
    ],
    "name": "Feyfobia",
    "text": "Teme a: Las hadas y los bosques encantados"
   },
   {
    "range": [
     18,
     18
    ],
    "name": "Tanatofobia",
    "text": "Teme a: Morir sin reencarnar (romper el Ciclo)"
   },
   {
    "range": [
     19,
     19
    ],
    "name": "Algofobia",
    "text": "Teme a: El dolor"
   },
   {
    "range": [
     20,
     20
    ],
    "name": "Monofobia",
    "text": "Teme a: Quedarse solo"
   }
  ]
 },
 "manias": {
  "name": "Manías",
  "formula": "1d20",
  "rows": [
   {
    "range": [
     1,
     1
    ],
    "name": "Cleptomanía",
    "text": "Compulsión: Robar objetos pequeños"
   },
   {
    "range": [
     2,
     2
    ],
    "name": "Bibliomanía",
    "text": "Compulsión: Coleccionar y leer libros y pergaminos"
   },
   {
    "range": [
     3,
     3
    ],
    "name": "Nosomanía",
    "text": "Compulsión: Creer que está enfermo o maldito"
   },
   {
    "range": [
     4,
     4
    ],
    "name": "Ablutomanía",
    "text": "Compulsión: Lavarse una y otra vez"
   },
   {
    "range": [
     5,
     5
    ],
    "name": "Aritmomanía",
    "text": "Compulsión: Contar cosas (pasos, monedas, enemigos)"
   },
   {
    "range": [
     6,
     6
    ],
    "name": "Agatomanía",
    "text": "Compulsión: Ser bueno de forma exagerada e imprudente"
   },
   {
    "range": [
     7,
     7
    ],
    "name": "Dicemanía",
    "text": "Compulsión: Apostar y jugar a los dados"
   },
   {
    "range": [
     8,
     8
    ],
    "name": "Geliomanía",
    "text": "Compulsión: Reírse en momentos inoportunos"
   },
   {
    "range": [
     9,
     9
    ],
    "name": "Clazomanía",
    "text": "Compulsión: Gritar sin control"
   },
   {
    "range": [
     10,
     10
    ],
    "name": "Pseudomanía",
    "text": "Compulsión: Mentir sin motivo"
   },
   {
    "range": [
     11,
     11
    ],
    "name": "Amenomanía",
    "text": "Compulsión: Optimismo delirante, niega el peligro"
   },
   {
    "range": [
     12,
     12
    ],
    "name": "Algomanía",
    "text": "Compulsión: Buscar el dolor propio"
   },
   {
    "range": [
     13,
     13
    ],
    "name": "Onomatomanía",
    "text": "Compulsión: Repetir una palabra o un nombre"
   },
   {
    "range": [
     14,
     14
    ],
    "name": "Hipomanía",
    "text": "Compulsión: No poder estar quieto ni callado"
   },
   {
    "range": [
     15,
     15
    ],
    "name": "Manía del maná",
    "text": "Compulsión: Buscar maná (inyecciones, Excitadores)"
   },
   {
    "range": [
     16,
     16
    ],
    "name": "Manía de la Ceniza",
    "text": "Compulsión: Buscar Inhibidores para no sentir"
   },
   {
    "range": [
     17,
     17
    ],
    "name": "Hagiomanía",
    "text": "Compulsión: Rezar y buscar señales de los dioses"
   },
   {
    "range": [
     18,
     18
    ],
    "name": "Doromanía",
    "text": "Compulsión: Regalar sus cosas"
   },
   {
    "range": [
     19,
     19
    ],
    "name": "Paranoia",
    "text": "Compulsión: Creer que todos conspiran contra él"
   },
   {
    "range": [
     20,
     20
    ],
    "name": "Tricotilomanía",
    "text": "Compulsión: Arrancarse el pelo o las escamas"
   }
  ]
 },
 "episodes": {
  "name": "Episodios de locura",
  "formula": "1d20",
  "rows": [
   {
    "range": [
     1,
     1
    ],
    "name": "Pánico",
    "text": "Huye de la fuente del horror a toda velocidad (usa Correr)."
   },
   {
    "range": [
     2,
     2
    ],
    "name": "Parálisis",
    "text": "Queda incapacitado. [Estados: incapacitado]"
   },
   {
    "range": [
     3,
     3
    ],
    "name": "Paranoia",
    "text": "Cree que un aliado es enemigo: desventaja en Perspicacia y rechaza su ayuda."
   },
   {
    "range": [
     4,
     4
    ],
    "name": "Llanto incontrolable",
    "text": "Desventaja en pruebas de CAR."
   },
   {
    "range": [
     5,
     5
    ],
    "name": "Risa histérica",
    "text": "No puede callar: desventaja en Sigilo."
   },
   {
    "range": [
     6,
     6
    ],
    "name": "Fijación",
    "text": "Obsesionado con un objeto o persona: gasta su acción acercándose o vigilándolo."
   },
   {
    "range": [
     7,
     7
    ],
    "name": "Furia",
    "text": "Ataca a lo más cercano."
   },
   {
    "range": [
     8,
     8
    ],
    "name": "Voces",
    "text": "Desventaja en concentración y Percepción."
   },
   {
    "range": [
     9,
     9
    ],
    "name": "Apatía",
    "text": "No actúa: sin acción ni reacción; solo se mueve si lo empujan."
   },
   {
    "range": [
     10,
     10
    ],
    "name": "Amnesia momentánea",
    "text": "Temporal: olvida lo ocurrido durante el episodio. Indefinido: olvida lo ocurrido en la última hora."
   },
   {
    "range": [
     11,
     11
    ],
    "name": "Mutismo",
    "text": "No puede hablar ni lanzar hechizos con componente verbal."
   },
   {
    "range": [
     12,
     12
    ],
    "name": "Temblores",
    "text": "Desventaja en ataques y pruebas de DES."
   },
   {
    "range": [
     13,
     13
    ],
    "name": "Náuseas",
    "text": "Vomita: incapacitado 1 ronda y envenenado mientras dure el episodio. [Estados: envenenado]"
   },
   {
    "range": [
     14,
     14
    ],
    "name": "Insomnio",
    "text": "Temporal: pierde su próximo descanso largo. Indefinido: sin descanso corto ni largo mientras dure."
   },
   {
    "range": [
     15,
     15
    ],
    "name": "Negación",
    "text": "Finge que nada pasó: no ataca ni se enfrenta a la fuente del horror."
   },
   {
    "range": [
     16,
     16
    ],
    "name": "Delirio de grandeza",
    "text": "Cree que puede con todo: no se retira ni acepta retirada."
   },
   {
    "range": [
     17,
     17
    ],
    "name": "Alucinación",
    "text": "Ve enemigos que no están: gasta su acción atacándolos."
   },
   {
    "range": [
     18,
     18
    ],
    "name": "Compulsión",
    "text": "Repite un gesto (contar, rezar): pierde su acción adicional."
   },
   {
    "range": [
     19,
     19
    ],
    "name": "Acto impulsivo",
    "text": "El DM decide un acto temerario del personaje."
   },
   {
    "range": [
     20,
     20
    ],
    "name": "Colapso",
    "text": "Cae propenso e inconsciente 1d4 rondas. [Estados: inconsciente]"
   }
  ]
 },
 "zone": {
  "name": "Zona del cuerpo",
  "formula": "1d6",
  "rows": [
   {
    "range": [
     1,
     2
    ],
    "name": "Cabeza",
    "text": "[Tabla: head]"
   },
   {
    "range": [
     3,
     4
    ],
    "name": "Brazo",
    "text": "Herido: desventaja en ataques y pruebas con ese brazo. | Perdido: sin objetos a dos manos ni arma + escudo; los hechizos somáticos necesitan la otra mano libre. | Cicatriz horrible: desventaja en Juego de manos y herramientas finas con esa mano."
   },
   {
    "range": [
     5,
     6
    ],
    "name": "Pierna",
    "text": "Herido: velocidad −10 pies. | Perdido: velocidad a la mitad y sin Correr; al moverte más de la mitad, salvación de DES CD 15 o caes propenso (con muleta o prótesis: solo −10 pies). | Cicatriz horrible: desventaja en Acrobacias y Sigilo."
   }
  ]
 },
 "head": {
  "name": "Cabeza",
  "formula": "1d4",
  "rows": [
   {
    "range": [
     1,
     1
    ],
    "name": "Ojo",
    "text": "Herido: desventaja en Percepción con la vista. | Perdido: lo anterior; si es el dominante, desventaja en ataques a distancia. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño; y desventaja en Percepción con la vista."
   },
   {
    "range": [
     2,
     2
    ],
    "name": "Oreja",
    "text": "Herido: desventaja en Percepción con el oído. | Perdido: lo anterior y desventaja en salvaciones contra efectos de sonido. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño; y desventaja en Percepción con el oído."
   },
   {
    "range": [
     3,
     3
    ],
    "name": "Mandíbula",
    "text": "Herido: hechizos con componente verbal piden salvación de CON CD 10. | Perdido: lo mismo con CD 15. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño; y los hechizos verbales piden salvación de CON CD 10."
   },
   {
    "range": [
     4,
     4
    ],
    "name": "Rostro",
    "text": "Herido: sin efecto. | Perdido: cicatriz horrible en el rostro. | Cicatriz horrible: ventaja en Intimidación; desventaja en Persuasión y Engaño."
   }
  ]
 }
};
