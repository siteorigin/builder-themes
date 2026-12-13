/** Solway's sample pictures: rooms, studios, clinics, and sessions in them. Each is an original, fictional, AI-generated image declared CC0-1.0 (NOTICE.md). */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./${file}`, import.meta.url)), name, alt, license: LICENSE });

export const SOLWAY_PLACES_MEDIA: PackMediaSource[] = [
  photo('therapist-room', 'therapist-room.jpg', 'Counselling room', 'Two armchairs angled towards one another, with water and tissues on the table between them.'),
  photo('therapist-room-detail', 'therapist-room-detail.jpg', 'Notebook and mug by the window', 'An open notebook and a mug on a small round table by the window.'),
  photo('therapist-online', 'therapist-online.jpg', 'Online appointment at home', 'A person in headphones at a desk by the window, facing a laptop.'),
  photo('physio-hero', 'physio-hero.jpg', 'Showing how to stand taller', 'A physiotherapist checks a standing patient’s posture, one hand between his shoulder blades.'),
  photo('physio-treatment', 'physio-treatment.jpg', 'Checking how a knee bends', 'A physiotherapist supporting a seated patient’s knee and heel as she watches.'),
  photo('physio-exercise', 'physio-exercise.jpg', 'Supported exercise with a resistance band', 'An older woman holding a wall rail lifts one leg against a resistance band, a physiotherapist beside her.'),
  photo('physio-reception', 'physio-reception.jpg', 'Clinic entrance and reception', 'The clinic entrance, with the reception desk straight ahead and a wooden bench on the right.'),
  photo('dental-mirror', 'dental-mirror.jpg', 'A look in the mirror', 'A dentist and a patient laughing together as they look into a hand mirror.'),
  photo('dental-hero', 'dental-hero.jpg', 'Dental practice reception', 'Two sage armchairs facing the curved wooden reception desk of a dental practice.'),
  photo('dental-surgery', 'dental-surgery.jpg', 'Treatment room from the doorway', 'A pale green dental chair beside a large window, seen from the treatment room door.'),
  photo('dental-reception', 'dental-reception.jpg', 'Waiting area by the window', 'A cushioned wooden bench in the waiting area next to a large window.'),
  photo('trainer-hero', 'trainer-hero.jpg', 'Coaching a goblet squat', 'A trainer beside a client who is squatting with a kettlebell held to her chest.'),
  photo('trainer-strength', 'trainer-strength.jpg', 'Kettlebell work', 'A client swinging a kettlebell to chest height in the training studio.'),
  photo('trainer-online', 'trainer-online.jpg', 'Coaching online', 'A trainer on a video call with a client at a desk beside a window.'),
  photo('trainer-outdoor', 'trainer-outdoor.jpg', 'Training outdoors', 'A trainer and client talking as they walk through a park, each carrying a kettlebell.'),
  photo('trainer-space', 'trainer-space.jpg', 'The training studio', 'An empty studio with a wooden floor, a mat and a rack of dumbbells by the window.'),
  photo('dental-welcome', 'dental-welcome.jpg', 'Dentist greeting a visitor', 'A dentist in a green tunic greeting a patient.'),
  photo('trainer-coaching', 'trainer-coaching.jpg', 'Coaching a band pull', 'A trainer and an older client stretching resistance bands side by side.'),
  photo('therapist-session', 'therapist-session.jpg', 'A counselling session', 'A counsellor leaning towards a visitor as she listens, one arm resting on the chair.'),
  photo('physio-mill', 'physio-mill.jpg', 'The entrance to a converted mill', 'A gently sloping path with a handrail leads from the car park to the mill’s glass doors.'),
  photo('dental-consult', 'dental-consult.jpg', 'A dentist explaining with a model', 'A dentist showing a model of teeth to a patient in the chair.'),
  photo('studio-tea', 'studio-tea.jpg', 'Tea after a class', 'Four people sitting on cushions and a bench with mugs of tea after a class.'),
  photo('salon-front', 'salon-front.jpg', 'A hair salon on a harbour street', 'The salon’s terracotta shopfront and open door on a street leading down to the harbour.'),
  photo('physio-conversation', 'physio-conversation.jpg', 'Physiotherapist listening to a patient', 'A physiotherapist listening to a patient seated on a treatment couch.'),
  photo('physio-plan', 'physio-plan.jpg', 'Drawing the exercises', 'A physiotherapist sketches three exercises on paper as a patient points to one.'),
  photo('physio-shoulder', 'physio-shoulder.jpg', 'Hands on a shoulder', 'A physiotherapist supporting a patient’s raised arm, one hand on his shoulder blade.'),
  photo('studio-rest', 'studio-rest.png', 'Resting at the end of class', 'An older man in pale lilac resting on his back, seen from above.'),
  photo('trainer-shopping', 'trainer-shopping.png', 'Kettlebell full of shopping', 'A worn black kettlebell packed like a shopping bag with leeks, carrots, a loaf and a lemon.'),
  photo('studio-reach', 'studio-reach.jpg', 'Extended side angle', 'A yoga teacher in extended side angle, one arm reaching overhead.'),
  photo('studio-figure', 'studio-figure.jpg', 'A standing side bend', 'A yoga teacher standing in a side bend, one arm overhead.'),
  photo('dental-hygiene', 'dental-hygiene.jpg', 'Showing how to brush', 'A hygienist showing a patient how to hold a toothbrush, using a model of teeth.'),
  photo('dental-children', 'dental-children.jpg', 'A child’s first visit', 'A dentist at eye level with a smiling child in the dental chair.'),
  photo('dental-models', 'dental-models.jpg', 'Tooth models and shades', 'Three plaster models of teeth beside a fan of shade samples.'),
];
