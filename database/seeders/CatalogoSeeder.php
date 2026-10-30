<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\Maquina;
use App\Models\PatronMovimiento;
use App\Models\TaxonomiaMusculo;
use App\Models\TipoEquipo;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Reemplaza TODO el catálogo y los datos de prueba por el catálogo base.
 * Uso:  php artisan db:seed --class=CatalogoSeeder
 * Es repetible: vuelve a dejar la base en el mismo estado cada vez.
 */
class CatalogoSeeder extends Seeder
{
    // Cuentas de prueba que se eliminan (con sus rutinas y sesiones).
    private const USUARIOS_PRUEBA = [
        'prueba-fuerza@test.com',
        'prueba-resistencia@test.com',
        'principiante-http@test.com',
        'gen-pu17@test.com',
        'gen-pu18@test.com',
        'gen-pu19@test.com',
        'gen-pu20@test.com',
    ];

    public function run(): void
    {
        // Con --force no se pregunta (útil si la consola no maneja bien la confirmación interactiva).
        if (!$this->command->option('force')
            && !$this->command->confirm('Esto borra rutinas, sesiones, ejercicios y catálogos actuales y los reemplaza por el catálogo base. ¿Continuar?', false)) {
            $this->command->info('Cancelado. No se modificó nada.');

            return;
        }

        try {
            // Sin transacción: TRUNCATE hace commit implícito en MySQL. Si algo fallara a medias,
            // basta volver a ejecutar el seeder, que parte siempre de cero.
            $this->limpiar();
            $this->cargarCatalogo();
        } catch (\Throwable $e) {
            // Se imprime el error real en texto plano para no depender del renderizador de excepciones.
            fwrite(STDERR, PHP_EOL.'ERROR EN EL SEEDER: '.get_class($e).': '.$e->getMessage().PHP_EOL
                .'en '.basename($e->getFile()).' línea '.$e->getLine().PHP_EOL);

            return;
        }

        $this->command->info('Catálogo base cargado: '.Ejercicio::count().' ejercicios.');
    }

    private function limpiar(): void
    {
        Schema::disableForeignKeyConstraints();

        foreach (['series', 'recomendaciones', 'sesiones', 'ejercicios_rutina', 'dias_rutina', 'rutinas',
            'ejercicios', 'maquinas', 'tipos_equipo', 'patrones_movimiento', 'taxonomia_musculos'] as $tabla) {
            DB::table($tabla)->truncate();
        }

        Schema::enableForeignKeyConstraints();

        // Las rutinas y sesiones de todos ya se borraron arriba (tu cuenta, las de admin y soporte se conservan);
        // aquí se eliminan además las cuentas de prueba.
        User::whereIn('email', self::USUARIOS_PRUEBA)->delete();
    }

    private function cargarCatalogo(): void
    {
        // Equipo: la complejidad de cada ejercicio se deriva de aquí.
        $equipos = [];
        foreach ([
            'Máquina guiada' => 'maquina_guiada',
            'Peso corporal' => 'peso_corporal',
            'Barra' => 'libre',
            'Mancuernas' => 'libre',
        ] as $nombre => $complejidad) {
            $equipos[$nombre] = TipoEquipo::create(['nombre' => $nombre, 'complejidad' => $complejidad]);
        }

        // Los seis primeros son los de la fase de adaptación (se recorren por id).
        $patrones = [];
        foreach ([
            'Empuje horizontal', 'Empuje vertical', 'Tracción horizontal', 'Tracción vertical',
            'Dominante de rodilla', 'Dominante de cadera',
            'Flexión de codo', 'Extensión de codo', 'Elevación lateral', 'Gemelos',
        ] as $nombre) {
            $patrones[$nombre] = PatronMovimiento::create(['nombre' => $nombre]);
        }

        $musculos = [];
        foreach ([
            ['Pectoral', 'grande', 'Pecho'],
            ['Deltoides', 'pequeno', 'Hombro'],
            ['Dorsal', 'grande', 'Espalda'],
            ['Trapecio', 'mediano', 'Espalda'],
            ['Bíceps', 'pequeno', 'Brazo'],
            ['Tríceps', 'pequeno', 'Brazo'],
            ['Cuádriceps', 'grande', 'Pierna'],
            ['Isquiotibiales', 'grande', 'Pierna'],
            ['Glúteos', 'grande', 'Pierna'],
            ['Gemelos', 'pequeno', 'Pierna'],
        ] as [$nombre, $tamano, $grupo]) {
            $musculos[$nombre] = TaxonomiaMusculo::create([
                'nombre' => $nombre,
                'tamano' => $tamano,
                'grupo_muscular' => $grupo,
            ]);
        }

        foreach (['Prensa de piernas', 'Jalón al pecho', 'Press de pecho', 'Press de hombro',
            'Remo sentado', 'Curl femoral', 'Extensión de cuádriceps', 'Peck deck'] as $nombre) {
            Maquina::create(['nombre' => $nombre, 'tipo_equipo_id' => $equipos['Máquina guiada']->id]);
        }

        // [nombre, patrón, equipo, músculo]. Dentro de cada patrón, la máquina guiada va primero.
        $ejercicios = [
            ['Press de pecho en máquina', 'Empuje horizontal', 'Máquina guiada', 'Pectoral'],
            ['Press de banca con barra', 'Empuje horizontal', 'Barra', 'Pectoral'],
            ['Press de banca con mancuernas', 'Empuje horizontal', 'Mancuernas', 'Pectoral'],
            ['Aperturas con mancuernas', 'Empuje horizontal', 'Mancuernas', 'Pectoral'],
            ['Flexiones', 'Empuje horizontal', 'Peso corporal', 'Pectoral'],

            ['Press de hombro en máquina', 'Empuje vertical', 'Máquina guiada', 'Deltoides'],
            ['Press militar con barra', 'Empuje vertical', 'Barra', 'Deltoides'],
            ['Press de hombro con mancuernas', 'Empuje vertical', 'Mancuernas', 'Deltoides'],
            ['Flexiones pike', 'Empuje vertical', 'Peso corporal', 'Deltoides'],

            ['Remo sentado en máquina', 'Tracción horizontal', 'Máquina guiada', 'Dorsal'],
            ['Remo con barra', 'Tracción horizontal', 'Barra', 'Dorsal'],
            ['Remo con mancuerna a una mano', 'Tracción horizontal', 'Mancuernas', 'Dorsal'],
            ['Remo invertido', 'Tracción horizontal', 'Peso corporal', 'Dorsal'],

            ['Jalón al pecho en máquina', 'Tracción vertical', 'Máquina guiada', 'Dorsal'],
            ['Dominadas', 'Tracción vertical', 'Peso corporal', 'Dorsal'],
            ['Remo al mentón con barra', 'Tracción vertical', 'Barra', 'Trapecio'],
            ['Encogimientos con mancuernas', 'Tracción vertical', 'Mancuernas', 'Trapecio'],

            ['Prensa de piernas', 'Dominante de rodilla', 'Máquina guiada', 'Cuádriceps'],
            ['Extensión de cuádriceps en máquina', 'Dominante de rodilla', 'Máquina guiada', 'Cuádriceps'],
            ['Sentadilla con barra', 'Dominante de rodilla', 'Barra', 'Cuádriceps'],
            ['Sentadilla goblet con mancuerna', 'Dominante de rodilla', 'Mancuernas', 'Cuádriceps'],
            ['Zancadas con mancuernas', 'Dominante de rodilla', 'Mancuernas', 'Cuádriceps'],
            ['Sentadilla con peso corporal', 'Dominante de rodilla', 'Peso corporal', 'Cuádriceps'],

            ['Curl femoral en máquina', 'Dominante de cadera', 'Máquina guiada', 'Isquiotibiales'],
            ['Peso muerto rumano con barra', 'Dominante de cadera', 'Barra', 'Isquiotibiales'],
            ['Peso muerto rumano con mancuernas', 'Dominante de cadera', 'Mancuernas', 'Isquiotibiales'],
            ['Hip thrust con barra', 'Dominante de cadera', 'Barra', 'Glúteos'],
            ['Puente de glúteos', 'Dominante de cadera', 'Peso corporal', 'Glúteos'],

            ['Curl de bíceps en máquina', 'Flexión de codo', 'Máquina guiada', 'Bíceps'],
            ['Curl de bíceps con barra Z', 'Flexión de codo', 'Barra', 'Bíceps'],
            ['Curl de bíceps con mancuernas', 'Flexión de codo', 'Mancuernas', 'Bíceps'],

            ['Extensión de tríceps en máquina', 'Extensión de codo', 'Máquina guiada', 'Tríceps'],
            ['Press francés con barra Z', 'Extensión de codo', 'Barra', 'Tríceps'],
            ['Extensión de tríceps con mancuerna', 'Extensión de codo', 'Mancuernas', 'Tríceps'],
            ['Fondos en banco', 'Extensión de codo', 'Peso corporal', 'Tríceps'],

            ['Elevaciones laterales en máquina', 'Elevación lateral', 'Máquina guiada', 'Deltoides'],
            ['Elevaciones laterales con mancuernas', 'Elevación lateral', 'Mancuernas', 'Deltoides'],

            ['Elevación de talones en máquina', 'Gemelos', 'Máquina guiada', 'Gemelos'],
            ['Elevación de talones con mancuernas', 'Gemelos', 'Mancuernas', 'Gemelos'],
            ['Elevación de talones de pie', 'Gemelos', 'Peso corporal', 'Gemelos'],
        ];

        foreach ($ejercicios as [$nombre, $patron, $equipo, $musculo]) {
            Ejercicio::create([
                'nombre' => $nombre,
                'grupo_muscular' => $musculos[$musculo]->grupo_muscular,
                'patron_movimiento_id' => $patrones[$patron]->id,
                'tipo_equipo_id' => $equipos[$equipo]->id,
                'musculo_principal_id' => $musculos[$musculo]->id,
                'complejidad' => $equipos[$equipo]->complejidad,
                'requiere_peso' => $equipo !== 'Peso corporal',
            ]);
        }
    }
}
