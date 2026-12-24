import bag from '../../assets/notebook/bag.webp';
import mail from '../../assets/notebook/mail.webp';
import key from '../../assets/notebook/key.webp';
import robot from '../../assets/notebook/robot.webp';
import kids from '../../assets/notebook/kids.webp';
import house from '../../assets/notebook/house.webp';

import produce from '../../assets/notebook/produce.webp?no-inline';
import pantry from '../../assets/notebook/pantry.webp?no-inline';
import calendar from '../../assets/notebook/calendar.webp?no-inline';
import heart from '../../assets/notebook/heart.webp?no-inline';
import pencil from '../../assets/notebook/pencil.webp?no-inline';
import dairy from '../../assets/notebook/dairy.webp?no-inline';
import drinks from '../../assets/notebook/drinks.webp?no-inline';
import person from '../../assets/notebook/person.webp?no-inline';

const illustrations = { bag, mail, key, robot, kids, house, produce, pantry, calendar, heart, pencil, dairy, drinks, person };

export default function NotebookArt({ name, className, width, height }) {
    return <img className={className ? `notebook-art ${className}` : "notebook-art"} src={illustrations[name]} alt="" width={width} height={height} />;
}
