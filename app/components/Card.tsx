interface CardProps {
  image: string;
  title?: string;
}

const Card: React.FC<CardProps> = ({ image, title }) => {
  return (
    <div className="flex-[0_0_100%] sm:flex-[0_0_50%] p-2 md:px-10">
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <img src={image} alt={title} className="w-full h-50 aspect-square object-cover" />
    </div>
  </div>
  );
};

export default Card;
