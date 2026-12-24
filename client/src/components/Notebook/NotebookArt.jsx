import bag from '../../assets/notebook/bag.webp';
import mail from '../../assets/notebook/mail.webp';
import key from '../../assets/notebook/key.webp';
import robot from '../../assets/notebook/robot.webp';
import kids from '../../assets/notebook/kids.webp';
import house from '../../assets/notebook/house.webp';

const illustrations = { bag, mail, key, robot, kids, house };

export default function NotebookArt({ name, className, width, height }) {
    return <img className={className} src={illustrations[name]} alt="" width={width} height={height} />;
}
