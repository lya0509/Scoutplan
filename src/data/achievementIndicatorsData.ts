// Catalogo Oficial de Indicadores de Logros de la Asociacion de Scouts de Venezuela (ASV)
// Extraido del manual oficial 'Indicadores de logros ASV.pdf'

export type GrowthAreaKey = 'corporalidad' | 'creatividad' | 'caracter' | 'afectividad' | 'sociabilidad' | 'espiritualidad';

export interface GrowthAreaInfo {
  key: GrowthAreaKey;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const GROWTH_AREAS: Record<GrowthAreaKey, GrowthAreaInfo> = {
  corporalidad: {
    key: 'corporalidad',
    name: 'Corporalidad',
    icon: '🏃',
    color: '#ef4444',
    description: 'Desarrollo físico, salud, higiene, uso del tiempo y habilidades motrices/al aire libre.'
  },
  creatividad: {
    key: 'creatividad',
    name: 'Creatividad',
    icon: '💡',
    color: '#f59e0b',
    description: 'Pensamiento ágil, resolución de problemas, expresión artística y propuestas innovadoras.'
  },
  caracter: {
    key: 'caracter',
    name: 'Carácter',
    icon: '🛡️',
    color: '#8b5cf6',
    description: 'Valores scouts, coherencia entre pensamiento y acción, responsabilidad y superación.'
  },
  afectividad: {
    key: 'afectividad',
    name: 'Afectividad',
    icon: '❤️',
    color: '#ec4899',
    description: 'Autoestima, asertividad, relaciones familiares, afecto y empatía hacia los demás.'
  },
  sociabilidad: {
    key: 'sociabilidad',
    name: 'Sociabilidad',
    icon: '🤝',
    color: '#3b82f6',
    description: 'Convivencia, trabajo en equipo, servicio comunitario, respeto a normas y ciudadanía.'
  },
  espiritualidad: {
    key: 'espiritualidad',
    name: 'Espiritualidad',
    icon: '🕊️',
    color: '#10b981',
    description: 'Trascendencia, relación con la naturaleza, principios espirituales y valores universales.'
  }
};

export const ACHIEVEMENT_INDICATORS_BY_STAGE: Record<GrowthAreaKey, Record<string, string[]>> = {
  "corporalidad": {
    "1": [
      "Cumple las tareas en la oportunidad en que se le pide.",
      "Define para cual fecha desea tener una insignia y trabaja para obtenerla.",
      "Usa la lectura como mecanismo para el descanso.",
      "Describe las diferencias que observa entre su organismo y el de otros.",
      "Pide a familiares y adultos Scouts la ayuda que requiere para adquirir habilidades y las practica.",
      "Mantiene en su casa la clasificación de ciertos desperdicios sólidos.",
      "Se da cuenta de los cambios en su organismo cuando hace un esfuerzo.",
      "Elabora un horario para sus actividades diarias en época de estudios.",
      "Disfruta las actividades de agilidad tanto física como mental.",
      "Elabora objetos utilitarios escogidos libremente.",
      "Se esfuerza por aprender habilidades que requiere en excursiones y acantonamientos.",
      "Identifica elementos propios del lugar donde realiza las excursiones.",
      "Identifica las destrezas que ha adquirido.",
      "Disfruta de sus actividades.",
      "Desarrolla acciones de higiene personal sin que se le solicite.",
      "Cumple con una rutina de limpieza, después de jugar.",
      "Asume la limpieza y el orden de áreas comunes en su casa."
    ],
    "2": [
      "Elabora y lleva a cabo un cronograma de trabajo ante una tarea a ejecutar",
      "Se asegura de mantener en buenas condiciones el lugar donde ha realizado actividades.",
      "Interviene en definir qué hacer y cuando hacerlo, para que junto a otros Lobatos y Lobeznas aprenda, estudie y ayude en su casa.",
      "Utiliza diversas formas para lograr el descanso con la aprobación familiar.",
      "Utiliza sus cinco sentidos en su relación con su familia y escuela, pudiendo describirlos con propiedad.",
      "Cumple las actividades que se le asignan, en el tiempo señalado, con la ayuda de otros",
      "Participa espontáneamente en actividades que requieren utilizar sus capacidades y explica lo hecho y el aporte que ha dado.",
      "Participa en actividades que le enseñen a mejorar la calidad de vida.",
      "Practica actividades individuales y en grupo, de carácter físico y mental. Integra su creatividad mental y su destreza física para provecho de su entorno.",
      "Se integra a actividades familiares, escolares, Scouts, efectuadas en un ambiente natural y ayuda a los demás a tener mejor experiencia.",
      "Aprende y disfruta de su relación con el medio natural, sin destruirlo.",
      "Describe cabalmente diferentes partes de su cuerpo y como ellas le permiten disfrutar la vida.",
      "Utiliza su cuerpo y su mente, de forma que se siente satisfecho consigo mismo.",
      "Cumple diariamente con acciones para mantenerse limpio.",
      "Mantiene limpio y en orden su espacio físico, según lo solicitado por sus padres, maestros y comunidad."
    ],
    "3": [
      "Elabora junto a los otros, el cronograma de trabajo del Consejo de Patrulla y vigila su cumplimiento.",
      "Programa junto a sus padres el uso de su tiempo libre.",
      "Utiliza la conversación con otros como medio para descansar.",
      "Determina la alimentación que requiere según su edad y actividad.",
      "Elabora su horario de actividades, dando especial atención a las que contribuyen a su desarrollo",
      "Explica los cambios orgánicos que observa en quienes son mayores que él o ella.",
      "Identifica los cambios que suceden en su organismo producto de su desarrollo, y las diferencias con los de otro sexo",
      "Invierte por lo menos 8 horas de sueño para descansar.",
      "Realiza actividades fuertes sin excederse",
      "Se vincula a grupos para realizar las actividades de su interés.",
      "Cumple un horario de estudios que le permite cumplir con lo que se le pide.",
      "Se prepara en la ciudad para los eventos al aire libre.",
      "Enseña a otros sus habilidades para vivir al aire libre",
      "Mantiene orden y limpieza en el campamento.",
      "Se plantea cómo quiere ser y actúa para lograrlo.",
      "Participa junto a sus mayores en la elaboración de la lista de alimentos y en la compra de los mismos.",
      "Describe lo que quiere lograr en la vida y cómo lo está logrando.",
      "Periódicamente, limpia a profundidad su cuarto y otras áreas de su casa.",
      "Incluye en sus actividades diarias la limpieza y el orden de sus objetos.",
      "Participa en actividades de la Unidad para restituir el orden y la limpieza de los locales que utiliza."
    ],
    "4": [
      "Ejecuta un programa de sus actividades de una semana, para cumplir con los diferentes roles que ejerce (familia, Scouts, estudios/ trabajo).",
      "Participa activamente en la decisión de cómo invertir su tiempo.",
      "Compagina las formas de descanso que le gustan con las obligaciones que le son propias.",
      "Razona cuales actividades son perjudiciales para su desarrollo social.",
      "Expresa su sexualidad en actividades sociales de forma de mantener buena autoestima y respetando la individualidad de quienes le rodean.",
      "Comprende los riesgos físicos y emocionales de una conducta sin autocontrol.",
      "Comprende como sus actividades afectan su desarrollo, y escoge las que les permitan preservar su organismo.",
      "Distribuye su tiempo entre actividades físicas y mentales, entre acción y pasividad, entre la soledad y el compartir.",
      "Acude con frecuencia al aire libre para efectuar actividades deportivas o recreativas y disfruta su relación con el medio natural.",
      "Aprovecha los recursos del aire libre y sus capacidades y evita utilizar los del medio urbano.",
      "Comprende cómo su accionar afecta el medio, se esfuerza por mejorarlo.",
      "Comprende lo perfecto de su persona y agradece a Dios por sus posibilidades y potencialidades.",
      "Identifica las actividades que son cónsonas con la imagen que desea de sí y las lleva a cabo.",
      "Se involucra en su comunidad para mejorarla",
      "Ejecuta acciones para lograr beneplácito e higiene a través del baño y el orden.",
      "Manifiesta en su accionar su preocupación por cuidar objetos y espacios."
    ],
    "5": [
      "Analiza su uso del tiempo y se impone correctivos.",
      "Busca recursos alternos, para lograr su bienestar, y que le permiten preservar o mejorar el ambiente",
      "En su tiempo libre incluye lapsos para descansar acordes con sus lapsos de actividad.",
      "Describe sus habilidades y debilidades orgánicas y reconoce medios para mejorarlas.",
      "Expone las normas (de seguridad, sanitarias, gerencia, operación) que hay que seguir en el trabajo escogido y por qué existen",
      "Discute con otros la evolución del organismo humano y como ello influye en la conducta de las personas.",
      "Identifica medios para adquirir habilidades y contacta a quienes las proveen.",
      "Se alimenta en forma balanceada.",
      "Respeta sus horas de sueño.",
      "Mantiene un programa de acción que está balanceado entre lo físico, lo social y lo reflexivo.",
      "Disfruta estar en grupo y la soledad.",
      "Disfruta la práctica de actividades físicas fuera de su entorno. .",
      "Pertenece a grupos cuyos propósitos deportivos y recreativos, comparte",
      "Cuida la vegetación cuando realiza actividades en un medio natural.",
      "Reconoce los aspectos positivos que los demás ven en él.",
      "Se vincula con grupos y acciones que le hacen sentirse bien y le aportan a su desarrollo personal.",
      "Hace un balance positivo de sus logros y actividades.",
      "Identifica factores que pueden perjudicar su salud y los evita.",
      "Se esfuerza en recoger todo lo utilizado para estudiar, trabajar, vestirse."
    ],
    "6": [
      "Administra el tiempo equilibradamente entre sus diversas obligaciones, practicando además formas apropiadas de descanso.",
      "Conoce su organismo, lo conserva armónicamente en buen estado y desarrolla sus posibilidades físicas, mentales y sociales.",
      "Crea formas de mejorar su estado físico y la de sus compañeros tomando en cuenta las limitaciones de cada individuo",
      "Participa en actividades deportivas y recreativas en un medio ambiente natural, conviviendo armónicamente con ese ambiente.",
      "Valora y mantiene una imagen adecuada de sí mismo, y cuida la higiene personal y la de su entorno."
    ]
  },
  "creatividad": {
    "1": [
      "Divulga a otros pasajes de su vida familiar.",
      "Se esfuerza por no desperdiciar los materiales que utiliza",
      "Relata una vivencia, exponiendo los hechos en secuencia.",
      "Participa en la invención colectiva de actividades para la Manada.",
      "Participa en la discusión de cómo mejorar una actividad ya efectuada en la Manada.",
      "Utiliza la creación a través de la mano para dar a conocer sus sentimientos.",
      "Contribuye con otros en el orden y limpieza del local de la unidad/Grupo.",
      "Elabora un dibujo donde refleja su comunidad local.",
      "Crea objetos que demuestran su interés en que no se maltrate el entorno.",
      "Participa con gusto en actividades con sus iguales de otras Unidades.",
      "Representa su comprensión de fechas importantes.",
      "Acompaña de buena gana a sus padres y hermanos cuando van a eventos de organizaciones diferentes a los Scouts.",
      "Expresa gráficamente como debe vivir el hombre en su medio ambiente.",
      "Se esfuerza por mejorar su labor en su casa."
    ],
    "2": [
      "Crea historietas para explicar cómo resolver situaciones de su comunidad.",
      "Describe manifestaciones culturales del país y sus protagonistas.",
      "Utiliza la representación gráfica para mostrar la labor que cumple en su casa en forma regular.",
      "Amplía las ideas de otros, complementándolas con las suyas.",
      "Elabora objetos de su invención, para decorar su cuarto.",
      "Aprovecha actividades fuera de su casa y del local Scout, para conocer la geografía, la gente, y el medio natural.",
      "Obtiene insignias libremente escogida y apoyado por sinodales de la comunidad.",
      "Recurre a la verbalización para dar a conocer sus ideas de cómo resolver un problema de su edificio o calle.",
      "Asume tareas específicas en la decoración y limpieza de su hogar.",
      "Estudia su entorno cuando realiza actividades en ambientes naturales, sin modificarlos o dañarlos",
      "Se integra a equipos de acción de su escuela.",
      "Ayuda a los más jóvenes a prepararse para trabajar en el mantenimiento del local y equipo, en forma sistemática.",
      "Entiende por qué se deben botar los desperdicios en lugares destinados a ello",
      "Se mantiene activo e integrado cuando acude a actividades de otras organizaciones de las cuales no es miembro frecuente.",
      "Describe cambios que ha visto en su edificio, barrio, que son buenos para su familia.",
      "Prepara ciertos alimentos para su familia."
    ],
    "3": [
      "Resuelve problemas de ingenio.",
      "Aporta ideas propias a las actividades de Patrulla, razonando su escogencia.",
      "Crea objetos que son útiles en la vida al aire libre, para tener bienestar.",
      "Elabora reportes sobre sus aprendizajes sobre la conservación del entorno y los da a conocer a otros.",
      "Realiza actividades con sus iguales, para conocer nuevos lugares y explorarlos.",
      "Utiliza medios no verbales para divulgar su punto de vista.",
      "Contribuye con otros en la mejora de su habitación y hogar.",
      "Asume nuevas tareas en su patrulla una vez que domina y ejerce con propiedad las anteriores.",
      "Trabaja solo y en Patrulla para adquirir habilidades y conocimientos nuevos.",
      "Diseña actividades para acercarse a otras nacionalidades y las disfruta.",
      "Comparte con otros miembros de su Patrulla una labor determinada.",
      "Participa activamente en el Consejo de Patrulla asumiendo una tarea concreta.",
      "Escoge su participación en un servicio, tomando en cuenta sus intereses y los demás miembros de la Patrulla."
    ],
    "4": [
      "Participa en la solución de problemas y tareas buscando vías nuevas en cada ocasión.",
      "Promueve y participa en visitas a centros de trabajo junto con sus iguales.",
      "Recopila y/o utiliza bienes de servicios relacionados con su interés laboral y determina ventajas y desventajas observadas.",
      "Resume los puntos que considera importantes de una charla o visita y expresa por qué los escogió.",
      "Aprovecha ideas de otros para crear nuevas soluciones a situaciones de rutina.",
      "Elabora un listado de normas que deben regir la producción de un bien o servicio.",
      "Expone verbalmente a sus iguales, cómo se siente ante situaciones novedosas.",
      "Organiza en su Patrulla un proyecto de mejora del medio ambiente y lo lleva a cabo.",
      "Prepara el ambiente de reuniones, de forma que los asistentes lo perciban grato.",
      "Describe con propiedad los aportes de Venezuela a la comunidad internacional de hoy.",
      "Contribuye a la mejora de su hogar a través de reparación de algo específico.",
      "Comparte con miembros de otras Tropas, un servicio.",
      "Participa en labores nuevas que le reportan aprendizaje de nuevos conocimientos y destrezas.",
      "Busca información sobre los orígenes de la nación moderna, e interpreta la interdependencia de los hechos.",
      "Informa a sus mayores los logros en sus tareas del equipo.",
      "Participa en eventos fuera de su Unidad, y comparte con personas diferentes a las habituales.",
      "Se informa de los cambios positivos que se observan en su comunidad.",
      "Se encarga de ciertos trabajos de mantenimiento, bajo guía de un conocedor.",
      "Promueve en la Tropa la ejecución de actividades fuera de lo urbano, a lugares no conocidos."
    ],
    "5": [
      "Se plantea más de una forma para resolver los problemas sobre los cuales desea actuar.",
      "Recorre parajes no conocidos y se vincula con los habitantes para conocer su estilo de vida.",
      "Participa en discusiones con sus iguales y propone vías de acción para atender el tema.",
      "Participa con ideas propias y novedosas, en discusiones destinadas a organizar actividades comunitarias o laborales",
      "Busca información sobre procesos que están cambiando en el país, y analiza lo que conoce.",
      "Investiga cuáles organizaciones existen en su comunidad para desempeño de actividades productivas y realiza un proyecto en alguna de ellas.",
      "Comunica a adultos no Scouts lo que piensa y siente, luego de participar en un proyecto social.",
      "Busca información de acciones que se estén realizando en otros lugares para ayudar a mejorar las condiciones de vida.",
      "Contribuye al éxito de proyectos de otros miembros de la Unidad, que hagan aportes a mejorar la calidad de vida de otros o propia.",
      "Se relaciona con instituciones o personas para investigar los logros del país y a sus principales actores.",
      "Se prepara antes de asumir labores para las cuales requiere destrezas que no tiene.",
      "Se involucra en labores de mantenimiento y decoración de locales donde realiza actividades",
      "Se vincula con jóvenes de otros Clanes u organizaciones para producir un resultado previamente definido.",
      "Invita a su Unidad a personas de otras organizaciones para compartir actividades",
      "Investiga las oportunidades a su alcance, de estudio en base a sus intereses y medios para completarlos.",
      "Describe el proceso productivo en el cual se ha vinculado incluyendo como su labor le agrega valor al bien o servicio que se entrega"
    ],
    "6": [
      "Actúa con agilidad mental ante las situaciones más diversas, desarrollando su capacidad de pensar, innovar y aventurar.",
      "Analiza diferentes tipos de trabajo que están presentes en su entorno, determinando cómo cada uno de ellos contribuye a la sociedad, las normas que lo rigen, y cómo responden a sus propios intereses.",
      "Expone lo que piensa y siente a través de los distintos medios de expresión, creando en los ambientes donde actúe, espacios gratos que faciliten el encuentro y el entendimiento entre las personas.",
      "Reconoce y analiza los eventos y conmemoraciones de carácter local, regional y/o nacional, que persiguen resaltar el acervo cultural, la historia, los personajes, importantes y la geografía del país.",
      "Conoce y aplica diversas formas de asociación y organización para desempeñar actividades productivas."
    ]
  },
  "caracter": {
    "1": [
      "Identifica cuando una conducta está de acuerdo con los valores Scouts.",
      "Escoge el momento en que desea pasar las pruebas en la Manada.",
      "Explica a los más nuevos qué quiere decir la Ley de la Manada.",
      "Explica la Ley y la Promesa refiriéndose a conductas válidas en la sociedad.",
      "Ofrece a sus padres su ayuda para las tareas derivadas de la vida familiar",
      "Acepta las normas impuestas por los adultos para mejorar la calidad de vida.",
      "Sigue las sugerencias de sus mayores para mejorar su conducta.",
      "Informa a sus mayores como va a realizar una tarea que se le asigna.",
      "Informa a los adultos scouts que lo acompañan, las pruebas y especialidades que quiere aprender",
      "Describe que le gusta más de lo que hace y explica su utilidad.",
      "Lista lo que le gusta y lo que no le gusta de sus resultados.",
      "Escucha a sus mayores cuando le dicen que debe por hacer mejor alguna cosa.",
      "Hace dibujos de su familia y se expone a sí mismo como parte de ella.",
      "Participa con ideas cuando se analiza la conducta de los miembros de su Unidad.",
      "Pide participar en actividades nuevas.",
      "Obedece las normas en juegos y vida al aire libre."
    ],
    "2": [
      "Demuestra que aplica los valores Scouts en sus actividades con su familia.",
      "Describe con propiedad las instituciones de su comunidad, con las que está vinculado.",
      "Da reconocimiento a sus pares, cuando otro niño se destaca ejecutando acciones diferentes a las que acostumbra.",
      "Opina sobre su conducta ante normativas escolares y familiares.",
      "Determina el conocimiento y las habilidades con las cuales quiere pasar a la siguiente Unidad.",
      "Elabora un conjunto de normas para hacer bien sus tareas en ella",
      "Identifica un error y trabaja para corregirlo.",
      "Da a conocer cuando ha terminado una tarea que se le ha asignado, para que otros aprendan como hacerlo.",
      "Participa en la toma de decisiones para definir las habilidades que quiere aprender un tiempo libre.",
      "Ofrece su ayuda en las actividades que realiza con habilidad.",
      "Reconoce a sus pares cuando estos se destacan actuando con valores scouts",
      "Enuncia una cosa que desea hacer mejor y solicita ayuda para ello.",
      "Manifiesta su alegría cuando es llamado a colaborar.",
      "Asume una tarea de orden dentro de su casa, y la cumple a cabalidad.",
      "Se plantea lo que desea hacer cuando se integra a un grupo de iguales y evalúa cómo lo ha hecho.",
      "Repite las tareas hasta que está satisfecho con su logro.",
      "Participa en actos públicos donde demuestra lo que sabe hacer bien"
    ],
    "3": [
      "Demuestra en sus actos lealtad y veracidad.",
      "Asume una tarea específica en su Patrulla y la lleva a cabo en forma constante y cada vez mejor.",
      "Acepta las decisiones de la Patrulla cuando están de acuerdo con los valores Scouts.",
      "Razona sus respuestas.",
      "Elabora un horario para adquirir habilidades y lo lleva a cabo junto con otros miembros de la Unidad.",
      "Solicita a sus mayores, opinión sobre sus logros y medios para perfeccionarlas.",
      "Se propone alcanzar algo definiendo cuan bien lo quiere hacer.",
      "Toma decisiones para mejorar una tarea que ha realizado.",
      "Asume funciones para las cuales se ha preparado.",
      "Evita comprometerse con responsabilidades para las cuales no posee las habilidades necesarias.",
      "Acepta los comentarios positivos que los demás hagan de sí, de una manera constructiva.",
      "Identifica tanto las cosas buenas que ha hecho, como las que debe mejorar.",
      "Mantiene al día el control de su progreso personal, en aquello que le gusta."
    ],
    "4": [
      "Explica con ejemplos la importancia de vivir de acuerdo con la Ley y la Promesa, y los utiliza en su vida cotidiana.",
      "Reconoce el valor de la heterogeneidad de los miembros de la patrulla.",
      "Aplica los valores Scouts cuando determina las normas que deben regir a la Patrulla.",
      "Evalúa sus acciones en relación con las normas que ha ayudado a definir.",
      "Se plantea nuevas formas de vida para su vida adulta y se prepara para ella.",
      "Vigila el correcto uso y mantenimiento de los aparatos eléctricos del hogar, para ahorro de energía",
      "Identifica un defecto en su forma de ser y planifica como corregirlo.",
      "Emprende una tarea y consulta cómo puede hacerla mejor que en el pasado.",
      "Colabora con otros para que dominen una tarea que sabe hacer bien.",
      "Acepta las observaciones de oro cuando se le pide mejorar su desempeño.",
      "Se muestra satisfecho cuando hace un esfuerzo por actuar bien, sin importar el resultado.",
      "Describe todos los logros que ha alcanzado hasta este momento de su vida y cuales quiere alcanzar.",
      "Se prepara con ahínco y acepta los resultados como expresión de su mejor esfuerzo."
    ],
    "5": [
      "Vela porque en su Unidad todos vivan de acuerdo con los Valores Scouts.",
      "Se responsabiliza por un proyecto para la mejora de un ambiente natural deteriorado",
      "Se vincula con centros de trabajo, haciendo pasantías y determina las características de la labor a diferentes niveles de la organización.",
      "Se responsabiliza por sus acciones.",
      "Participa en establecer normas y se esfuerza en cumplirlas en forma razonada.",
      "Rinde informe del resultado de las labores que asume y lo discute con sus iguales",
      "Lista sus logros y las mejoras que desea en cada tarea que asume",
      "Elabora una meta para su crecimiento personal.",
      "Busca trabajar al lado de personas con más experiencia, para aprender de ellas.",
      "Se autoevalúa ante sus compañeros de Unidad, y describe sus destrezas.",
      "Busca la opinión de otros cuando considera que su labor no es lo que él esperaba.",
      "Expresa con libertad lo que disfruta y le gusta.",
      "Enuncia su vida futura mostrando una imagen positiva de sí mismo.",
      "Se expresa de sí mismo con calificativos positivos.",
      "Utiliza productos del país que satisfacen sus necesidades."
    ],
    "6": [
      "Actúa de manera consecuente con los valores que inspiran la Ley y la Promesa Scouts, y construye su proyecto de vida en base a dichos valores.",
      "Demuestra sus capacidades personales para desempeñar cualquier labor que asume, en forma responsable, en su equipo, y con deseos de búsqueda constante del perfeccionamiento",
      "Mantiene autenticidad al demostrar coherencia entre su pensamiento, su expresión verbal y el resultado de su acción creadora.",
      "Asume la vida como un proceso constante de perfectibilidad, asumiendo la responsabilidad que tiene para que se dé y para que se alcance sus logros.",
      "Identifica sus posibilidades y limitaciones, aceptándose con capacidad de autocrítica y manteniendo a la vez una buena imagen de sí mismo.",
      "Asume la responsabilidad de su propia formación",
      "Busca medios para conocer más profundamente a su país, demostrando orgullo por los logros alcanzados por éste."
    ]
  },
  "afectividad": {
    "1": [
      "Se observa a sí mismo y comprende que es único.",
      "Realiza actividades de diversión cuidando no dañar animales y plantas",
      "Le interesa conocer a otros.",
      "Plantea sus ideas francamente.",
      "Comparte con niños y niñas de su edad, que acaba de conocer, en un ambiente de amistad.",
      "Comparte con alegría el afecto de sus padres y hermanos.",
      "Comparte sus éxitos con su familia y acepta sus fracasos como parte del crecimiento.",
      "Ejerce su capacidad de cambio a la vez que se siente tranquilo.",
      "Describe como le gustaría fuera su escuela, para aprender mejor.",
      "Explica cómo se puede mantener la belleza de la naturaleza."
    ],
    "2": [
      "Se quiere a sí mismo y descubre su propia capacidad para relacionarse con otros.",
      "Elabora objetos que expresan sentimientos positivos ante el país.",
      "Se relaciona con otras personas francamente (sin manipular).",
      "Muestra afecto a los demás sin dejar de apreciarse a sí mismo.",
      "Disfruta actividades con niños y niñas de su edad, en un ambiente social.",
      "Participa en la vida familiar demostrando amor por cada uno.",
      "Comparte con sus hermanos actividades y objetos, siendo cuidadoso.",
      "Describe las costumbres de grupos indígenas del país, de partes lejanas.",
      "Expresa sus sentimientos libremente.",
      "Expresa sus pensamientos y acepta nuevas ideas",
      "Conversa con sus familiares para saber qué piensan de su labor en la casa y cómo los beneficia.",
      "Cuida animales y plantas a su alcance."
    ],
    "3": [
      "Identifica los cambios en su desarrollo sexual y los acepta con tranquilidad.",
      "Se involucra en proyectos conservacionistas organizados por la Unidad.",
      "Acepta su realidad y es feliz en ella.",
      "Se acerca a los demás sin temor a ideas nuevas y sin timidez.",
      "Descubre que el amor es la base de las relaciones humanas y centro de su felicidad.",
      "Acepta la autoridad de sus padres basada en su experiencia y en el amor.",
      "Comprende que su futuro está fuera de su casa actual y con el amor de los suyos.",
      "Piensa independientemente",
      "Lee para buscar su desarrollo personal",
      "Diseña actividades con sus iguales para preservar la naturaleza",
      "Practica expresiones de afecto."
    ],
    "4": [
      "Explica su desarrollo sexual, así como el de otro sexo.",
      "Colabora en la preservación de espacios para la vida natural.",
      "Acepta y comprende el punto de vista y la verdad de los demás.",
      "Expresa su visión del mundo y la acepta como propia.",
      "Participa en actividades que pretenden la felicidad ajena, entendiendo en ellas un acto de amor.",
      "Manifiesta alegría por los logros de sus familiares.",
      "Acude a sus padres y hermanos mayores en busca de respuestas a sus inquietudes.",
      "Obedece con disciplina y razonadamente",
      "Escoge lo que quiere leer.",
      "Expresa satisfacción por los nuevos conocimientos y habilidades adquiridas.",
      "Expresa amor sin imponer condiciones apoyado en la pareja.",
      "Vela por el cumplimiento de normas y costumbres del país, dentro de su unidad.",
      "Conversa con sus padres y profesores o tutores los intereses del momento y su visión de su futuro."
    ],
    "5": [
      "Se relaciona con personas de otro sexo en forma grata y con afecto por parte de los dos.",
      "Entiende que el amor en una relación se basa en el respeto y en la necesidad de desarrollarse",
      "Descubre y desarrolla sus capacidades de autodominio",
      "Ayuda y recibe ayuda de otros, obteniendo de ellos un aprendizaje.",
      "Reconoce en los demás el derecho a ser distintos.",
      "Comprende que su felicidad personal gira en torno a su capacidad para amar.",
      "Manifiesta su felicidad y amor a su pareja",
      "Respeta las diferencias de carácter y de intereses de sus familiares.",
      "Involucra a sus padres en los eventos importantes para sí.",
      "Participa con su familia en momentos de convivencia diaria.",
      "Acepta el mérito de su propio éxito, sin hacer alarde de ello.",
      "Ve en sí mismo fuentes de su propio valor.",
      "Es responsable de la mejora de su hogar, en compañía de los adultos.",
      "Ayuda a los más jóvenes en sus tareas, y en el uso del tiempo libre en forma sana y divertida.",
      "Se acerca a sus padres en momentos de felicidad y tristeza para dar y buscar apoyo.",
      "Practica actividades en su comunidad y se integra con grupos humanos diferentes."
    ],
    "6": [
      "Conoce, acepta y respeta su sexualidad y la de las personas de otro sexo como expresión de amor.",
      "Demuestra orgullo de ser venezolano, a través de adoptar las normas y costumbres que identifican a la comunidad nacional, y conociendo las instituciones que la forman, a la vez que acepta las demás nacionalidades y costumbres",
      "Demuestra conducta asertiva y una actitud afectuosa hacia las demás personas, sin inhibiciones y sin perjuicio de la propia persona.",
      "Se integra a grupos, asociaciones u organizaciones para el desempeño de actividades productivas, de servicio o de aporte.",
      "Se integra a relaciones sociales y construye su felicidad personal en el amor.",
      "Reconoce la familia como base de la sociedad, convirtiendo la suya en una comunidad de amor conyugal, filial y fraterno.",
      "Adapta sus actividades para que todos puedan participar y sentirse bien con lo que hacen. Mantiene un estado interior de libertad, equilibrio y madurez emocional"
    ]
  },
  "sociabilidad": {
    "1": [
      "Muestra respeto por el país y las personas que en él habitan",
      "Conversa con sus padres sobre las normas que se le piden cumpla, para saber el porqué de ellas.",
      "Aplica la Ley de la Manada en su vida diaria.",
      "Reconoce los platos típicos de diferentes partes del país",
      "Cuida el uso del material, de acuerdo con lo que se le pide.",
      "Explica a otros como mejorar el medio ambiente de su comunidad",
      "Se acerca a nuevos miembros de su Unidad y salón para entablar amistad.",
      "Expresa oralmente consejos que daría a un familiar para que hiciera un buen trabajo.",
      "Contribuye al mantenimiento del equipo de la Unidad.",
      "Muestra un comportamiento adecuado al viajar en transporte público.",
      "Obedece las instrucciones que le son dadas.",
      "Identifica las normas que debe cumplir para vivir en su barrio, edificio, calle",
      "Cumple con las tareas que se le asignan",
      "Rehace de buen grado el trabajo cuando se le orienta a mejorar.",
      "Expresa ante varias personas, lo que deduce de su observación sobre las tareas de un artesano.",
      "Conoce a miembros de su comunidad que son originarios de otros países.",
      "Comprende la importancia de la paz entre los pueblos",
      "Obedece las órdenes de sus padres y maestros.",
      "Apoya a la Unidad en su trabajo, para el mantenimiento de local y equipo, sin requerir que se le ordene.",
      "Demuestra amistad a los miembros de otros grupos Scouts.",
      "Participa en actos conmemorativos patrios.",
      "Discute con sus iguales en qué contribuyen al bienestar de las personas los trabajos de familiares.",
      "Acepta las normas de su casa, escuela y su Unidad."
    ],
    "2": [
      "Comprende las razones de las normas que debe cumplir",
      "Comparte con otros miembros de su Unidad, expresiones de cultura de otros países.",
      "Aplica las normas de conducta.",
      "Aplica en las actividades lo aprendido para hacer buen uso de los equipos.",
      "Se acerca a personas de la sociedad que contribuyen al bienestar colectivo para conocer su labor",
      "Se acerca a niños de su edad, para realizar juegos y otras actividades que le atraen.",
      "Conversa con sus padres sobre la importancia de cuidar las áreas verdes.",
      "Cuida los materiales que le entrega el Grupo, para hacer actividades.",
      "Ayuda a personas no conocidas al hacer uso del transporte público.",
      "Se interesa en adquirir habilidades de acuerdo a su edad e intereses.",
      "Pregunta a sus padres, maestros, como se efectúan las tareas que le han sido asignadas",
      "Observa con cuidado las normas que le son dadas cuando se le asigna una tarea.",
      "Se esfuerza por mejorar sus tiempos y cantidad de trabajo.",
      "Utiliza los símbolos de la hermandad mundial y conoce su significado.",
      "Reconoce a figuras de otros países que han hecho aportes a Venezuela",
      "Disfruta de compartir con personas de otras latitudes",
      "Reconoce en los adultos la experiencia que tienen.",
      "Participa a gusto en actividades con sus iguales de otras unidades",
      "Expresa como su familia y él conviven en armonía con la naturaleza.",
      "Propone a su familia adoptar normas que le han dado resultado en otros medios."
    ],
    "3": [
      "Solicita la ayuda de personas ajenas al Grupo para aprender habilidades, que requieran a un experto.",
      "Ayuda a la patrulla a evaluar cómo es la conducta de sus integrantes y propone correctivos.",
      "Hace esfuerzos por ser ejemplo de la conducta que se acuerde en su equipo de iguales.",
      "Comparte con sus iguales las vivencias en otras partes del país.",
      "Pone en práctica lo que aprende para hacer buen uso de los materiales que utiliza en su casa y en la escuela.",
      "Acude a sus mayores cuando considera que se ha violado un derecho de alguien cercano.",
      "Comparte con otros jóvenes de su edad, en forma grata, aún sin ser amigos.",
      "Junto con sus iguales adopta el cuidado de un ser vivo de su comunidad.",
      "Identifica lo que la sociedad le da para su beneficio",
      "Identifica por lo menos una labor productiva de su interés e investiga oportunidades en su entorno.",
      "Utiliza con cuidado los recursos del medio que debe utilizar en su escuela.",
      "Hace buen uso de las áreas comunes y de los parques públicos.",
      "Acepta la dirección de personas más experimentadas, cuando asume tareas nuevas.",
      "Conoce sus habilidades y las que quisiera tener",
      "Identifica cuales tareas puede asumir con mínima preparación sin que se corran riesgos.",
      "Se fija niveles de excelencia al aprender nuevas destrezas.",
      "Promueve la participación de su Patrulla en las actividades Institucionales.",
      "Conoce el aporte de figuras venezolanas a otros países del continente",
      "Respeta las opiniones diferentes a la suya y busca puntos de encuentro.",
      "Asume las tareas y deberes que se derivan de su vinculación a la Patrulla.",
      "Participa en actividades destinadas a mejorar el entorno, con Patrullas de otros Grupos.",
      "Identifica normas concretas de convivencia con animales y plantas que no están en cautiverio.",
      "Reconoce las manifestaciones culturales de su región, en aspectos como canto, danza, artesanía.",
      "Practica algunas manifestaciones de cultura de su región.",
      "Explica normas o costumbres del país, que identifican a sus habitantes",
      "Propone y discute con su Patrulla las normas que deben regir sus tareas dentro de ella",
      "Se prepara junto a su Patrulla para participar en actividades conservacionistas.",
      "Cumple las normas básicas para la convivencia armónica con su medio social."
    ],
    "4": [
      "Integra a sus actividades Scouts recursos provenientes de la comunidad, sin perjuicio de ésta.",
      "Se interesa por comprender como se cumplen las normas en la comunidad donde vive, y busca el origen de su vigencia actual.",
      "Se preocupa por mejorar su vivencia de los valores éticos.",
      "Utiliza los recursos disponibles en el lugar del campamento, impactando lo menos posible el ambiente.",
      "Adquiere conocimientos para hacer buen uso de los recursos necesarios para lograr bienestar.",
      "Valora positivamente los esfuerzos que se hagan en el país, para su mejora",
      "Asiste a eventos en su comunidad para conocer mejor su país.",
      "Se relaciona con integrantes de otras organizaciones para conocer su labor.",
      "Reconoce las instituciones de servicio de su comunidad y el papel que deben jugar",
      "Comprende al aporte de Venezuela al desarrollo de otros países.",
      "Reconoce los recursos de su comunidad local y como puede acceder a ellos.",
      "Orienta a sus iguales para utilizar adecuadamente las instalaciones de uso comunitario.",
      "Participa activamente en proyectos elaborados por los más experimentados, y para los cuales puede dar aportes positivos",
      "Asume tareas concretas cuando está seguro de que tiene suficiente preparación.",
      "Busca conocer las habilidades y conocimientos para asumir tareas que son delicadas o que solo pueden hacerse previa preparación personal.",
      "Se involucra con nuevas tareas cuando domina las que puede realizar en un momento determinado.",
      "Se interesa por conocer las características del Escultismo en otras latitudes.",
      "Estudia la realidad de otros pueblos",
      "Defiende la libre expresión de los hombres.",
      "Plantea a sus padres y Adultos scouts sus opiniones, acatando las instrucciones que le son dadas.",
      "Aplica en su casa actitudes, habilidades y conocimientos desarrolladas en los Scouts.",
      "Identifica cuales acciones conservacionistas deben realizarse para mejorar su localidad.",
      "Participa en proyectos desarrollo comunitario de carácter interinstitucional.",
      "Promueve en la Unidad actividades de educación de la comunidad en el cuido del medio ambiente.",
      "Contribuye en el establecimiento de reglas y normas de los grupos a los cuales pertenece."
    ],
    "5": [
      "Participa en eventos para dar a conocer los valores del país a personas de otras latitudes.",
      "Asume una actitud crítica ante la conducta de líderes y figuras públicas de su país.",
      "Identifica normas que desea cambiar y razona su escogencia.",
      "Se involucra en acciones de grupos, para el análisis de los valores éticos que deben regir la conducta humana",
      "Se integra activamente en un proyecto de mejora del medio ambiente, sugiriendo acciones concretas.",
      "Conoce organizaciones sociales de servicio de su comunidad, en las cuales puede prestar ayuda.",
      "Junto a la Unidad y su comunidad define acciones a seguir para restituir las condiciones de vida de un hábitat natural.",
      "Participa en actividades de servicio que se llevan a cabo en el medio donde se encuentra.",
      "Realiza un servicio junto con la comunidad para ayudar a conservar el medio ambiente",
      "Se integra a actividades al aire libre y vigila que no sea contaminado",
      "Utiliza los mecanismos e instancias, para la defensa del individuo.",
      "Reconoce los recursos que existen en su comunidad regional, y los cuidados que deben brindársele para su preservación",
      "Se integra a grupos que mantienen instalaciones de uso comunal.",
      "Elabora proyectos de servicio a la comunidad.",
      "Asume compromisos con su comunidad cuando está convencido que le interesan y le son de provecho",
      "Invita a jóvenes de otras instituciones para que se integren a sus proyectos",
      "Se mantiene involucrado con una tarea, perfeccionando su desempeño y proporcionando nuevas alternativas",
      "Mantiene contacto con miembros de la Hermandad Scout más allá de las fronteras.",
      "Se vincula con proyectos para la integración de los países.",
      "Se integra a acciones para defender la paz en el país y en el mundo.",
      "Identifican las autoridades que conducen la sociedad en lo social, escolar, religioso, etc.",
      "Acata las leyes vigentes a pesar de no considerarlas justas y busca las razones para su puesta en vigencia",
      "Expresa a sus iguales la importancia de convivir con el medio para la preservación de la especie.",
      "Se integra a equipos de trabajo para defender sus derechos y ejercer sus deberes ciudadanos.",
      "Recorre la geografía del país, según sus posibilidades. Se integra a equipos de acción de bienestar colectivo de permanencia en el tiempo.",
      "Se acerca a nacionales de otros países y disfruta su compañía.",
      "Acepta las normas sociales sin renunciar al derecho de poder cambiarlas."
    ],
    "6": [
      "Utiliza adecuadamente los recursos que le provee el entorno para el logro de su bienestar y/o el de otros, plantas, y con la mínima modificación del ambiente de estos, vigilando la preservación de la vida de animales y plantas.",
      "Vive y convive críticamente con las normas y valores que constituyen la nación, asumiendo un papel activo y constructivo ante los cambios que requerirá.",
      "Participa en la mejora del medio ambiente cuando las circunstancias lo requieran, para restituir las condiciones para la vida de los seres propios de ese lugar o de aquellos que se haya determinado adaptar, a fin de mejorar la calidad de vida y la preservación de la naturaleza.",
      "Genera acciones que permiten utilizar adecuadamente los recursos del país (renovables o no) para el bienestar colectivo e individual, sin perjuicio el uno del otro.",
      "Coopera en la adaptación de los espacios en los que participa y donde ejecuta actividades",
      "Participa activamente en labores requeridas en la comunidad local, regional o nacional, para mejorar la productividad y bienestar colectivos, que estén ajustadas a las normas sociales y éticas, y los valores que le son propios",
      "Promueve la cooperación internacional, la hermandad mundial y el encuentro de los pueblos luchando por la comprensión y la paz.",
      "Acepta la autoridad y respeta la disciplina que de ella se desprende.",
      "Actúa de acuerdo con las normas éticas y de buena costumbre, que da la sociedad."
    ]
  },
  "espiritualidad": {
    "1": [
      "Acepta el derecho de los demás a tener diferentes intereses.",
      "Reconoce los símbolos Patrios y les rinde honores.",
      "En juegos y representaciones comparte con todos sin distingo",
      "Inventa relatos sobra la amistad entre el hombre y la naturaleza .",
      "Le interesa conocer la vida en la naturaleza.",
      "Se esfuerza por hacer bien las cosas.",
      "Explica cómo hacer feliz a Dios.",
      "Reconoce las obligaciones que le impone su Fe y su Iglesia.",
      "Conoce sus orígenes y las tradiciones de la familia."
    ],
    "2": [
      "Se integra a diferentes grupos humanos conociendo los gustos de sus miembros",
      "Ejemplifica la importancia de mantener el equilibrio ecológico entre los seres vivos.",
      "Da algunas ideas de cómo se puede hacer para restituir la vida en algún lugar.",
      "Se muestra contento al participar en actividades con iguales de otras instituciones.",
      "Practica en su grupo de pares la igualdad de derechos y deberes.",
      "Busca dentro de sí las razones para su conducta y se esfuerza por cumplir con lo que es mejor para todos.",
      "Cuida a animales o plantas para que crezcan sanos.",
      "Vive en armonía con sus vecinos, se preocupa por ellos.",
      "Descubre cualidades en otras personas.",
      "Cumple los deberes que se derivan de su Fe según las costumbres de su Iglesia y respeta la de los demás.",
      "Participa en actividades con personas de otro género, que le permitan observar las características y valores particulares que los hacen destacarse."
    ],
    "3": [
      "Se alegra de formar parte de un grupo y se comporta con camaradería.",
      "Explica como su comportamiento conservacionista lo ayuda a mejorar la calidad de vida de su familia.",
      "Acepta que cada persona es única, identifica las virtudes de cada quien.",
      "Demuestra por qué un medio ambiente perdió las condiciones para albergar vida.",
      "Demuestra que se esfuerza por dar un paso más, por acercarse a quienes no se le acercan",
      "Participa en el Consejo de Patrulla, llegando a acuerdos sobre cómo conducirse .",
      "Hace de su medio un lugar que refleje la obra de Dios.",
      "Cumple con sus responsabilidades en la Patrulla, para que los demás sean felices.",
      "Reconoce en su medio a personajes que se entregan al servicio de los demás, e identifica sus cualidades",
      "Comprende la importancia del respeto por la Vida",
      "Compara sus principios religiosos con los Valores Scouts.",
      "Comprende las conmemoraciones de fechas patrias, al conocer las razones y logros del evento.",
      "Se esfuerza en mejorar sus habilidades.",
      "Tiene una visión positiva del país y con gran potencial."
    ],
    "4": [
      "Establece comunicación con las personas más diversas con franca confianza en sí mismo y en sus ideas.",
      "Conoce las virtudes de diferentes razas, credos y clases sociales, aceptándolas en su realidad.",
      "Investiga la opinión de otros y relata las conclusiones, aun cuando difieran de las suyas",
      "Realiza junto a su Unidad las acciones necesarias para restituir las condiciones de vida de un lugar. .",
      "Protege el medio para que perdure por la eternidad.",
      "Participa en celebraciones de tradición en su casa y en las de sus amigos.",
      "Busca el avance propio y el avance de quienes le rodean, a través de valores que mejoran la calidad de vida.",
      "Se inspira en Dios para asumir su papel en la sociedad.",
      "Analiza la importancia de que el hombre viva en armonía con la naturaleza",
      "Participa en actividades donde refleja su apego a la Vida.",
      "Participa en proyectos que le permitan mejorar la calidad de convivencia con el medio ambiente.",
      "Expresa abiertamente su Credo de manera cotidiana según las costumbres de su Iglesia y respetando a quienes tengan otra religión"
    ],
    "5": [
      "Se comunica con personas de pensamientos diferentes de forma armónica.",
      "Identifica los recursos con los cuales cuenta su comunidad para el bienestar del ser humano.",
      "Participa en grupos humanos que, con intereses comunes, actúan como pueblo que busca la verdad.",
      "Entabla conversaciones con otras personas sobre cómo mejorar la forma en que vivimos.",
      "Descubre valores en personas de su entorno, con las cuales no comparte intereses",
      "Enseña a otros como la belleza de la naturaleza es manifestación de la obra de Dios.",
      "Busca fortaleza interior para ante los obstáculos para seguir adelante",
      "Busca en su interior cualidades humanas para el bienestar de otros",
      "Invierte tiempo para reflexionar sobre sí mismo y sobre su forma y necesidad de trascender.",
      "Hace concreta la manifestación personal de su Fe en obras de acción social realizadas en grupo."
    ],
    "6": [
      "Dialoga con todas las personas, cualquiera sea su credo, raza o clase social, buscando establecer vínculos de comunicación entre los hombres, y un acercamiento conjunto a la verdad",
      "Practica la aceptación e igualdad sin distinción de género y aprecia como esta conducta mejora su vida",
      "Identifica en la naturaleza, en el hombre y en sí mismo, la presencia de Dios.",
      "Convive armónicamente con el medio considerando que este aspecto es importante para su propia preservación y de las demás especies, propias o no del lugar.",
      "Integra sus principios religiosos a su conducta cotidiana, estableciendo coherencia entre su Fe, su vida personal y su participación social"
    ]
  }
};

/**
 * Retorna las etapas aplicables segun la rama scout:
 * - Manada: Etapas 1 y 2
 * - Tropa: Etapas 3 y 4
 * - Caminantes: Etapa 5
 * - Clan: Etapas 5 y 6
 */
export function getStagesForUnit(unit?: string | null): string[] {
  const clean = (unit || '').toLowerCase().trim();
  if (clean === 'manada') return ['1', '2'];
  if (clean === 'tropa') return ['3', '4'];
  if (clean === 'caminantes' || clean === 'comunidad') return ['5'];
  if (clean === 'clan' || clean === 'rover' || clean === 'rovers') return ['5', '6'];
  return ['1', '2', '3', '4', '5', '6'];
}

/**
 * Retorna todas las etapas combinadas para una o más unidades (Sinodal)
 */
export function getStagesForUnits(units: string[]): string[] {
  const stageSet = new Set<string>();
  units.forEach(u => {
    getStagesForUnit(u).forEach(st => stageSet.add(st));
  });
  return Array.from(stageSet).sort();
}

/**
 * Obtiene todos los indicadores de un area para una rama o ramas especificas
 */
export function getIndicatorsForAreaAndUnit(area: GrowthAreaKey, unitOrUnits?: string | string[] | null): { stage: string; text: string }[] {
  const units = Array.isArray(unitOrUnits) ? unitOrUnits : [unitOrUnits || ''];
  const stages = getStagesForUnits(units);
  const areaData = ACHIEVEMENT_INDICATORS_BY_STAGE[area] || {};
  const result: { stage: string; text: string }[] = [];

  stages.forEach(st => {
    const list = areaData[st] || [];
    list.forEach(txt => {
      if (txt && txt.trim()) {
        result.push({ stage: st, text: txt.trim() });
      }
    });
  });

  return result;
}
