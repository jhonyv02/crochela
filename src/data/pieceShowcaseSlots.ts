import rugMandalaImg from '../assets/images/crochet_rug_mandala_1795482933300.webp';
import amigurumiBearImg from '../assets/images/crochet_amigurumi_bear_1795482933087.webp';
import cardiganWearableImg from '../assets/images/crochet_cardigan_wearable_1795482934461.webp';
import bagToteImg from '../assets/images/crochet_bag_tote_1795482934827.webp';
import beachTopImg from '../assets/images/crochet_beach_top_1795482935130.webp';
import babyBlanketImg from '../assets/images/crochet_baby_blanket_1795482935238.webp';
import ovalRugImg from '../assets/images/crochet_oval_rug_1795484517011.webp';
import bucketHatImg from '../assets/images/crochet_bucket_hat_1795484516537.webp';
import coasterSetImg from '../assets/images/crochet_coaster_set_1795484518546.webp';
import cushionDecorImg from '../assets/images/crochet_cushion_decor_1795482935873.webp';
import amigurumiBunnyImg from '../assets/images/crochet_amigurumi_bunny_1795559473646.webp';
import babyBeanieImg from '../assets/images/crochet_baby_beanie_1795559474678.webp';
import babyBootiesImg from '../assets/images/crochet_baby_booties_1795484518430.webp';
import babyCardiganImg from '../assets/images/crochet_baby_cardigan_1795559472875.webp';
import beachDressImg from '../assets/images/crochet_beach_dress_1795559583912.webp';
import beachKimonoImg from '../assets/images/crochet_beach_kimono_1795559474865.webp';
import beachSkirtImg from '../assets/images/crochet_beach_skirt_1795484518943.webp';
import bohoVestImg from '../assets/images/crochet_boho_vest_1795559474214.webp';
import gridBlouseImg from '../assets/images/crochet_grid_blouse_1795559472601.webp';
import kitchenRunnerImg from '../assets/images/crochet_kitchen_runner_1795559474944.webp';

export interface PieceShowcaseSlot {
  id: string;
  index: number;
  label: string;
  pieceName: string;
  imageUrl: string;
  alt: string;
}

const PIECE_IMAGES = [
  { imageUrl: rugMandalaImg, pieceName: 'Tapete Mandala Folha' },
  { imageUrl: amigurumiBearImg, pieceName: 'Ursinho Mel Amigurumi' },
  { imageUrl: cardiganWearableImg, pieceName: 'Cardigã Quadradinhos da Vovó' },
  { imageUrl: bagToteImg, pieceName: 'Bolsa Tote de Praia' },
  { imageUrl: beachTopImg, pieceName: 'Top Cropped de Crochê' },
  { imageUrl: babyBlanketImg, pieceName: 'Manta Bebê Chevron' },
  { imageUrl: ovalRugImg, pieceName: 'Tapete Oval Clássico' },
  { imageUrl: bucketHatImg, pieceName: 'Chapéu Bucket Hat' },
  { imageUrl: coasterSetImg, pieceName: 'Jogo Descanso de Copos' },
  { imageUrl: cushionDecorImg, pieceName: 'Almofada Boho Geométrica' },
  { imageUrl: amigurumiBunnyImg, pieceName: 'Coelhinha Amigurumi' },
  { imageUrl: babyBeanieImg, pieceName: 'Gorrinho Recém-Nascido' },
  { imageUrl: babyBootiesImg, pieceName: 'Sapatinho de Bebê' },
  { imageUrl: babyCardiganImg, pieceName: 'Cardigã Infantil' },
  { imageUrl: beachDressImg, pieceName: 'Vestido Saída de Praia' },
  { imageUrl: beachKimonoImg, pieceName: 'Quimono Renda de Praia' },
  { imageUrl: beachSkirtImg, pieceName: 'Saia Longa de Crochê' },
  { imageUrl: bohoVestImg, pieceName: 'Colete Boho com Franjas' },
  { imageUrl: gridBlouseImg, pieceName: 'Blusa Pontos Quadriculados' },
  { imageUrl: kitchenRunnerImg, pieceName: 'Trilha de Mesa para Cozinha' },
];

export const PIECE_SHOWCASE_SLOTS: PieceShowcaseSlot[] = Array.from({ length: 20 }, (_, i) => {
  const num = i + 1;
  const padded = String(num).padStart(2, '0');
  const piece = PIECE_IMAGES[i % PIECE_IMAGES.length];
  return {
    id: `showcase-${padded}`,
    index: num,
    label: `Peça #${padded}`,
    pieceName: piece.pieceName,
    imageUrl: piece.imageUrl,
    alt: `Peça de crochê ${piece.pieceName} criada com o sistema Crochela`,
  };
});
