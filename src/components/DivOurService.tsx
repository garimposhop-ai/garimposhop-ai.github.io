interface ServiceProps {
  emoji: string;
  title: string;
  text: string;
}

export function DivOurService({ emoji, title, text }: ServiceProps) {
  return (
    <div class="col-12 col-md-12 mb-4">
      <h4 class="mt-2">
        {emoji} {title}
      </h4>
      <p>{text}</p>
    </div>
  );
}
