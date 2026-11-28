import './status-icons.css';

import { useEffect, useMemo, useState } from 'react';

import { getCharacterStat } from '../../domain/character/getCharacterStat';
import type { Character, Equipment } from '../../domain/types';
import { BaseStatNames } from '../../domain/types';

interface Props {
    character: Character;
    equipment?: Equipment[];
}

interface StatusIndicator {
    stat: BaseStatNames;
    direction: 'up' | 'down';
    url: string;
}

const BASE_URL = 'https://liamj.b-cdn.net/assets/images/dungeon_crawler';

const STAT_TO_IMAGE_NAME: Partial<Record<BaseStatNames, string>> = {
    [BaseStatNames.attack]: 'attack',
    [BaseStatNames.defence]: 'defence',
    [BaseStatNames.healthPoints]: 'health_points',
    [BaseStatNames.magicAttack]: 'magic_attack',
    [BaseStatNames.magicDefence]: 'magic_defence',
    [BaseStatNames.magicPoints]: 'magic_points',
    [BaseStatNames.mind]: 'mind',
};

const STAT_ORDER: BaseStatNames[] = [
    BaseStatNames.healthPoints,
    BaseStatNames.magicPoints,
    BaseStatNames.attack,
    BaseStatNames.magicAttack,
    BaseStatNames.defence,
    BaseStatNames.magicDefence,
    BaseStatNames.mind,
];

const CYCLE_INTERVAL_MS = 2000;

export const StatusIcons = ({ character, equipment = [] }: Props) => {
    const [cycleIndex, setCycleIndex] = useState(0);

    const statusIndicators = useMemo(() => {
        const indicators: StatusIndicator[] = [];

        for (const stat of STAT_ORDER) {
            const imageName = STAT_TO_IMAGE_NAME[stat];
            if (!imageName) {
                continue;
            }

            const baselineStat = getCharacterStat(character, equipment, stat, true);
            const currentStat = getCharacterStat(character, equipment, stat, false);

            if (currentStat > baselineStat) {
                indicators.push({
                    stat,
                    direction: 'up',
                    url: `${BASE_URL}/arrow_up_${imageName}.png`,
                });
            } else if (currentStat < baselineStat) {
                indicators.push({
                    stat,
                    direction: 'down',
                    url: `${BASE_URL}/arrow_down_${imageName}.png`,
                });
            }
        }

        return indicators;
    }, [character, equipment]);

    useEffect(() => {
        if (statusIndicators.length <= 3) {
            setCycleIndex(0);
            return;
        }

        const intervalId = setInterval(() => {
            setCycleIndex((previousIndex) => (previousIndex + 1) % (statusIndicators.length - 2));
        }, CYCLE_INTERVAL_MS);

        return () => clearInterval(intervalId);
    }, [statusIndicators.length]);

    if (statusIndicators.length === 0) {
        return null;
    }

    const displayedIndicators: StatusIndicator[] = [];

    if (statusIndicators.length <= 3) {
        displayedIndicators.push(...statusIndicators);
    } else {
        displayedIndicators.push(statusIndicators[0]);
        displayedIndicators.push(statusIndicators[1]);

        const remainingCount = statusIndicators.length - 2;
        const safeCycleIndex = cycleIndex % remainingCount;
        displayedIndicators.push(statusIndicators[2 + safeCycleIndex]);
    }

    return (
        <div className="status-icons">
            {displayedIndicators.map((indicator) => (
                <img
                    key={`${indicator.stat}-${indicator.direction}`}
                    className="status-icons__icon"
                    src={indicator.url}
                    alt={`${indicator.stat} ${indicator.direction}`}
                />
            ))}
        </div>
    );
};
