import { l, type L } from "@/lib/i18n";
import type { Family } from "./types";

type FamilyInfo = { name: L; question: L; stages: [L, L, L, L, L] };

/** The five stages are shared inside a family. They are what Compare synchronises on. */
export const FAMILY: Record<Family, FamilyInfo> = {
  aiming: {
    name: l("Aiming", "Наведение", "Көздеу"),
    question: l("How does the robot aim?", "Как робот наводится?", "Робот қалай көздейді?"),
    stages: [
      l("Locate", "Поиск цели", "Нысананы табу"),
      l("Aim", "Наведение", "Көздеу"),
      l("Spin up", "Разгон", "Үдету"),
      l("Feed", "Подача", "Беру"),
      l("Launch", "Бросок", "Лақтыру"),
    ],
  },
  shooter: {
    name: l("Shooter", "Шутер", "Атқыш"),
    question: l("What grips the ball, and which balls fit?", "Что держит мяч и какие мячи проходят?", "Допты не ұстайды және қай доп сияды?"),
    stages: [
      l("Wait", "Ожидание", "Күту"),
      l("Set", "Настройка", "Баптау"),
      l("Spin up", "Разгон", "Үдету"),
      l("Grip", "Зацеп", "Ілу"),
      l("Launch", "Бросок", "Лақтыру"),
    ],
  },
  intake: {
    name: l("Intake", "Захват", "Жинағыш"),
    question: l("Where does it pick up?", "Откуда он берёт?", "Допты қайдан алады?"),
    stages: [
      l("Approach", "Подъезд", "Жақындау"),
      l("Contact", "Контакт", "Жанасу"),
      l("Grip", "Захват", "Қысу"),
      l("Transfer", "Передача", "Өткізу"),
      l("Hold", "Удержание", "Ұстап тұру"),
    ],
  },
  sorting: {
    name: l("Sorting", "Сортировка", "Сұрыптау"),
    question: l("Does it need to know what it holds?", "Нужно ли знать, что внутри?", "Ішінде не бар екенін білу керек пе?"),
    stages: [
      l("Enter", "Вход", "Кіру"),
      l("Measure", "Измерение", "Өлшеу"),
      l("Decide", "Решение", "Шешім"),
      l("Separate", "Разделение", "Бөлу"),
      l("Clear", "Освобождение", "Босату"),
    ],
  },
  feeding: {
    name: l("Storage and feed", "Хранение и подача", "Сақтау және беру"),
    question: l("What waits between intake and shot?", "Что ждёт между захватом и броском?", "Жинау мен лақтыру арасында не тұрады?"),
    stages: [
      l("Load", "Загрузка", "Жүктеу"),
      l("Queue", "Очередь", "Кезек"),
      l("Ready", "Готовность", "Дайын"),
      l("Release", "Выпуск", "Жіберу"),
      l("Advance", "Сдвиг", "Жылжыту"),
    ],
  },
  drivetrain: {
    name: l("Drivetrain", "Шасси", "Жүріс бөлігі"),
    question: l("What can it do without turning?", "Что он может, не поворачиваясь?", "Бұрылмай не істей алады?"),
    stages: [
      l("Forward", "Вперёд", "Алға"),
      l("Sideways", "Вбок", "Бүйірге"),
      l("Rotate", "Поворот", "Бұрылу"),
      l("Combine", "Совмещение", "Біріктіру"),
      l("Pushed", "Толкают сбоку", "Бүйірден итеру"),
    ],
  },
};
