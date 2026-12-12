import { Icon } from "./icons";

interface ServiceProps {
  icon: string;
  title: string;
  text: string;
}

export function DivOurService({ icon, title, text }: ServiceProps) {
  return (
    <div class="gs-service">
      <h3>
        <Icon name={icon} size={22} />
        {title}
      </h3>
      <p>{text}</p>
    </div>
  );
}
