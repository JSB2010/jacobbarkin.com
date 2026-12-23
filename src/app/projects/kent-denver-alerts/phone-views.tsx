import Image from "next/image";
import { BatteryFull, ChevronLeft, ChevronUp, ChevronDown, LockKeyhole, Mail, MessageCircle, Signal, Wifi } from "lucide-react";
import styles from "./phone-views.module.css";

function Status({ locked = false }: { locked?: boolean }) {
  return (
    <div className={styles.status} aria-hidden="true">
      {locked ? <LockKeyhole /> : <span>11:52</span>}
      <span className={styles.island} />
      <span className={styles.signals}><Signal /><Wifi /><BatteryFull /></span>
    </div>
  );
}

function SchoolMark() {
  return <Image src="/projects/kent-denver-alerts/sun.webp" alt="" width={38} height={38} unoptimized />;
}

const views = [
  ["texts", "Messages"],
  ["mail", "Email"],
  ["lock", "Lock screen"],
] as const;

export function PhoneViews() {
  return (
    <section className={styles.showcase} aria-labelledby="phone-views">
      <div className="wrap">
        <h2 id="phone-views">What families receive</h2>
        <p className={styles.intro}>
          A parent reading a text in English, an email in Spanish or a notification
          in Chinese needs the same two details about an early dismissal. When does
          school close, and when do the buses leave?
        </p>

        <div className={styles.gallery}>
          <fieldset className={styles.switcher}>
            <legend className="sr-only">Choose a phone view</legend>
            {views.map(([key, title]) => (
              <label key={key}>
                <input type="radio" name="phone-view" value={key} defaultChecked={key === "texts"} />
                {title}
              </label>
            ))}
          </fieldset>

          <figure className={styles.texts}>
            <figcaption>Messages <span>English</span></figcaption>
            <div className={styles.device}>
              <Status />
              <div className={styles.from}>
                <ChevronLeft aria-hidden />
                <SchoolMark />
                <span>Kent Denver School</span>
              </div>
              <p className={styles.time}>Text Message<br />Today 11:52 AM</p>
              <p className={styles.bubble}>
                [Kent Denver School] Due to heavy snow, campus closes at 12:30 PM today.
                Buses leave at 12:45. Please arrange pickup.
              </p>
            </div>
          </figure>

          <figure className={styles.mail}>
            <figcaption>Email <span lang="es">Español</span></figcaption>
            <div className={styles.device} lang="es">
              <Status />
              <div className={styles.mailNav} aria-hidden="true">
                <ChevronLeft /> Recibidos <ChevronUp /><ChevronDown />
              </div>
              <div className={styles.sender}>
                <SchoolMark />
                <strong>Kent Denver School Alerts</strong>
                <span>11:52</span>
              </div>
              <div className={styles.letter}>
                <strong>Salida anticipada hoy debido a la nieve</strong>
                <p>Estimadas familias de Kent Denver:</p>
                <p>
                  Debido a la fuerte nevada, el campus cerrará hoy a las <b>12:30 p. m.</b>
                  {" "}Los autobuses saldrán a las <b>12:45 p. m.</b>
                </p>
                <p>Por favor, organicen la recogida de su estudiante. Las actividades
                  extracurriculares y los deportes quedan cancelados.</p>
                <p>Gracias,<br />Kent Denver School</p>
              </div>
            </div>
          </figure>

          <figure className={styles.lock}>
            <figcaption>Notification Center <span lang="zh-Hans">中文</span></figcaption>
            <div className={`${styles.device} ${styles.wallpaper}`} lang="zh-Hans">
              <Status locked />
              <p className={styles.date}>12月9日 星期三</p>
              <p className={styles.clock}>11:52</p>
              <div className={styles.notice}>
                <MessageCircle aria-hidden fill="white" />
                <div>
                  <span>现在</span><strong>Kent Denver School</strong>
                  <p>[Kent Denver School] 由于大雪，校园今天中午12:30关闭。校车12:45发车。请安排接送。</p>
                </div>
              </div>
              <div className={styles.notice}>
                <Mail aria-hidden />
                <div>
                  <span>现在</span><strong>Kent Denver School Alerts</strong>
                  <b>因大雪今日提前放学</b>
                  <p>尊敬的Kent Denver家长：由于大雪，学校今天将于中午12:30提前关闭……</p>
                </div>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
