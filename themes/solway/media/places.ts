/** Solway's sample pictures: rooms, studios, clinics, and sessions in them. Each is an original, fictional, AI-generated image declared CC0-1.0 (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const SOLWAY_PLACES_MEDIA: PackMediaSource[] = [
  photo('therapist-room', 'therapist-room.jpg', 'Counselling room', 'A quiet counselling room with a sage armchair and a boucle armchair angled towards each other, a small wooden side table with a glass of water and tissues, a large plant and linen curtains at a tall window.'),
  photo('therapist-room-detail', 'therapist-room-detail.jpg', 'Notebook and mug by the window', 'A blank notebook and a speckled stoneware mug on a round wooden side table beside a window, with a sprig of eucalyptus in a small glass vase.'),
  photo('therapist-online', 'therapist-online.jpg', 'Online appointment at home', 'A person wearing headphones, seen from behind, sitting at a tidy wooden desk with a laptop for a video appointment, with a trailing plant and a window beside them.'),
  photo('physio-hero', 'physio-hero.jpg', 'Showing how to stand taller', 'A physiotherapist with short silver hair and glasses, one hand between a patient\'s shoulder blades and the other on his arm as he stands tall, beside a window.'),
  photo('physio-treatment', 'physio-treatment.jpg', 'Checking how a knee bends', 'A physiotherapist in a navy polo shirt on a low stool, supporting the heel and knee of a patient who sits on a treatment couch and watches.'),
  photo('physio-exercise', 'physio-exercise.jpg', 'Supported exercise with a resistance band', 'An older woman holding a wall rail and lifting one leg to the side against a resistance band, as a physiotherapist in a white and grey tunic stands close behind her.'),
  photo('physio-reception', 'physio-reception.jpg', 'Clinic entrance and reception', 'A small clinic entrance with a light oak reception desk, a large plant, a wooden bench with cushions and a receptionist working in the background.'),
  photo('dental-mirror', 'dental-mirror.jpg', 'A look in the mirror', 'A dentist in grey scrubs leaning beside an older patient in the dental chair, both laughing as they look into the hand mirror the patient holds, in a bright white room.'),
  photo('dental-hero', 'dental-hero.jpg', 'Dental practice reception', 'A bright dental practice reception with a curved light wood desk, pendant lamps, plants, sage armchairs and a receptionist seated softly in the background.'),
  photo('dental-surgery', 'dental-surgery.jpg', 'Treatment room from the doorway', 'A calm, empty dental treatment room seen from the doorway, with a pale sage and white chair, cream cabinets and a large window with a plant on the sill.'),
  photo('dental-reception', 'dental-reception.jpg', 'Waiting area by the window', 'A waiting area with a long oak bench and linen cushion, a floating shelf with a vase and a trailing plant, and a large window onto a tree-lined street.'),
  photo('trainer-hero', 'trainer-hero.jpg', 'Coaching a goblet squat', 'A personal trainer giving a quiet cue to a client holding a kettlebell in a goblet squat, in a small daylit studio with a window and a wooden floor.'),
  photo('trainer-strength', 'trainer-strength.jpg', 'Kettlebell work', 'A client in profile swinging a kettlebell to chest height in a small strength studio, with a barbell rack softly out of focus behind.'),
  photo('trainer-online', 'trainer-online.jpg', 'Coaching online', 'A trainer seen from behind at a wooden desk coaching a client on a laptop video call, with a resistance band on a hook, a rolled mat and a plant.'),
  photo('trainer-outdoor', 'trainer-outdoor.jpg', 'Training outdoors', 'A trainer with long braids and a client walking across a park in early light, each carrying a kettlebell and talking.'),
  photo('trainer-space', 'trainer-space.jpg', 'The training studio', 'An empty small training studio in daylight with a wooden floor, a rack of dumbbells, a rolled mat, a window and plants.'),
  photo('dental-welcome', 'dental-welcome.jpg', 'Dentist greeting a visitor', 'A dentist in a sage green tunic smiling at a patient at the start of an appointment, in a bright surgery with pale oak cupboards.'),
  photo('trainer-coaching', 'trainer-coaching.jpg', 'Coaching a band pull', 'A personal trainer and an older client smiling at each other while they both pull a resistance band at chest height, in a studio with a warm plaster wall.'),
  photo('therapist-session', 'therapist-session.jpg', 'A counselling session', 'A counsellor in an armchair listening to a client, who sits with their back to the camera, in a daylit room with a large plant.'),
  photo('physio-mill', 'physio-mill.jpg', 'The entrance to a converted mill', 'Glass doors into a brick mill building, with a gently sloping paved approach, a handrail, climbing plants and parking spaces beside it.'),
  photo('dental-consult', 'dental-consult.jpg', 'A dentist explaining with a model', 'A dentist in a sage green tunic holding a model of teeth while he talks with a patient beside a bright window.'),
  photo('studio-tea', 'studio-tea.jpg', 'Tea after a class', 'Four people sitting on cushions and a low bench with mugs of tea after a class, in a sunlit studio with rolled mats.'),
  photo('salon-front', 'salon-front.jpg', 'A hair salon on a harbour street', 'A red-painted salon shopfront with plants by the open door, arched mirrors and leather chairs inside, and boats at the end of the street.'),
  photo('physio-conversation', 'physio-conversation.jpg', 'Physiotherapist listening to a patient', 'A physiotherapist with short silver hair and glasses on a stool, listening to a patient who sits on a treatment couch and explains something with one hand.'),
  photo('physio-plan', 'physio-plan.jpg', 'Drawing the exercises', 'A physiotherapist’s hand drawing three stick-figure exercises on a sheet of paper while a patient points to one of them.'),
  photo('physio-shoulder', 'physio-shoulder.jpg', 'Hands on a shoulder', 'A physiotherapist close beside a patient, one hand pressing beside his shoulder blade and the other supporting his lifted arm.'),
  photo('studio-rest', 'studio-rest.png', 'Resting at the end of class', 'An older man in pale lilac lying at rest, seen from straight above.'),
  photo('trainer-shopping', 'trainer-shopping.png', 'Kettlebell full of shopping', 'A worn black kettlebell packed like a shopping bag with leeks, carrots, a loaf and a lemon.'),
  photo('studio-reach', 'studio-reach.jpg', 'Extended side angle', 'A yoga teacher in pale lilac holding extended side angle pose, one long line from her back foot to her raised fingertips, against a deep plum wall.'),
  photo('studio-figure', 'studio-figure.jpg', 'A standing side bend', 'A yoga teacher alone in a standing side bend, one arm long overhead, against a bare plaster wall in soft window light.'),
  photo('dental-hygiene', 'dental-hygiene.jpg', 'Showing how to brush', 'A dental hygienist in a white tunic showing a patient how to hold a toothbrush, on a large model of teeth, in a bright surgery.'),
  photo('dental-children', 'dental-children.jpg', 'A child’s first visit', 'A dentist crouching to a child’s eye level as she sits on the dental chair and shows him her teeth, with a parent seated behind.'),
  photo('dental-models', 'dental-models.jpg', 'Tooth models and shades', 'Three plaster models of teeth and a small fan of tooth shade samples on an oak worktop by a window.'),
];
