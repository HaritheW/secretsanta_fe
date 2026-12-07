import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  Briefcase,
  Clapperboard,
  Coffee,
  Cookie,
  Droplets,
  Gamepad2,
  Gem,
  Gift,
  HandHeart,
  Headphones,
  Heart,
  Home,
  Laugh,
  Leaf,
  Minus,
  Monitor,
  Moon,
  Music,
  Palette,
  PenLine,
  Pencil,
  Shirt,
  Sparkles,
  TreePine,
  Dumbbell,
  CircleDashed,
} from 'lucide-react'

export type GiftCategory =
  | 'gadgets_technology'
  | 'cute_creative'
  | 'self_care'
  | 'fashion_accessories'
  | 'chocolates_snacks'
  | 'books_stationery'
  | 'surprise_me'

export type HobbyInterest =
  | 'gaming_technology'
  | 'movies_tv'
  | 'music'
  | 'reading_learning'
  | 'fitness_sports'
  | 'art_crafts'
  | 'food_coffee'
  | 'plants_nature'

export type GiftExperience =
  | 'practical_everyday'
  | 'unique_unlikely'
  | 'personalized_handmade'
  | 'fun_laugh'
  | 'more_comfortable'
  | 'memorable_meaningful'

export type StyleTheme =
  | 'minimalist_simple'
  | 'cute_aesthetic'
  | 'modern_stylish'
  | 'colourful_vibrant'
  | 'dark_elegant'
  | 'nature_inspired'
  | 'no_preference'
  | 'other'

export type ChoiceOption<T extends string> = {
  value: T
  label: string
  icon: LucideIcon
}

export const GIFT_CATEGORY_OPTIONS: ChoiceOption<GiftCategory>[] = [
  { value: 'gadgets_technology', label: 'Gadgets & Technology', icon: Headphones },
  { value: 'cute_creative', label: 'Cute & Creative Items', icon: Sparkles },
  { value: 'self_care', label: 'Self-care & Personal Care', icon: Droplets },
  { value: 'fashion_accessories', label: 'Fashion & Accessories', icon: Shirt },
  { value: 'chocolates_snacks', label: 'Chocolates, Snacks & Treats', icon: Cookie },
  { value: 'books_stationery', label: 'Books & Stationery', icon: BookOpen },
  { value: 'surprise_me', label: "Surprise me! I'm open to anything", icon: Gift },
]

export const HOBBY_OPTIONS: ChoiceOption<HobbyInterest>[] = [
  { value: 'gaming_technology', label: 'Gaming & Technology', icon: Gamepad2 },
  { value: 'movies_tv', label: 'Movies & TV Shows', icon: Clapperboard },
  { value: 'music', label: 'Music', icon: Music },
  { value: 'reading_learning', label: 'Reading & Learning', icon: BookOpen },
  { value: 'fitness_sports', label: 'Fitness & Sports', icon: Dumbbell },
  { value: 'art_crafts', label: 'Art, Crafts & Creativity', icon: Palette },
  { value: 'food_coffee', label: 'Food, Coffee & Exploring', icon: Coffee },
  { value: 'plants_nature', label: 'Plants & Nature', icon: Leaf },
]

export const GIFT_EXPERIENCE_OPTIONS: ChoiceOption<GiftExperience>[] = [
  { value: 'practical_everyday', label: 'Something practical that I can use every day', icon: Briefcase },
  { value: 'unique_unlikely', label: "Something unique that I wouldn't buy for myself", icon: Gem },
  { value: 'personalized_handmade', label: 'Something personalized or handmade', icon: PenLine },
  { value: 'fun_laugh', label: 'Something fun that makes me laugh', icon: Laugh },
  { value: 'more_comfortable', label: 'Something that makes my life more comfortable', icon: Home },
  { value: 'memorable_meaningful', label: 'Something memorable or meaningful', icon: HandHeart },
]

export const STYLE_THEME_OPTIONS: ChoiceOption<StyleTheme>[] = [
  { value: 'minimalist_simple', label: 'Minimalist & Simple', icon: Minus },
  { value: 'cute_aesthetic', label: 'Cute & Aesthetic', icon: Heart },
  { value: 'modern_stylish', label: 'Modern & Stylish', icon: Monitor },
  { value: 'colourful_vibrant', label: 'Colourful & Vibrant', icon: Palette },
  { value: 'dark_elegant', label: 'Dark & Elegant', icon: Moon },
  { value: 'nature_inspired', label: 'Nature-inspired', icon: TreePine },
  { value: 'no_preference', label: 'No particular preference', icon: CircleDashed },
  { value: 'other', label: 'Other (please specify)', icon: Pencil },
]

export const OPTION_LABELS: Record<string, string> = Object.fromEntries(
  [
    ...GIFT_CATEGORY_OPTIONS,
    ...HOBBY_OPTIONS,
    ...GIFT_EXPERIENCE_OPTIONS,
    ...STYLE_THEME_OPTIONS,
  ].map((option) => [option.value, option.label]),
)
