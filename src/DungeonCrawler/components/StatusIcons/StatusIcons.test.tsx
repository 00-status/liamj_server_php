import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { BaseStatNames, DamageScaleMethod, EquipmentSlot } from '../../domain/types';
import type { Character, Equipment } from '../../domain/types';

import { StatusIcons } from './StatusIcons';

describe('StatusIcons', () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    const createCharacter = (modifiers = []): Character => ({
        id: 'char-1',
        name: 'Hero',
        stats: {
            [BaseStatNames.healthPoints]: 100,
            [BaseStatNames.magicPoints]: 50,
            [BaseStatNames.attack]: 20,
            [BaseStatNames.magicAttack]: 15,
            [BaseStatNames.defence]: 10,
            [BaseStatNames.magicDefence]: 10,
            [BaseStatNames.critChance]: 5,
            [BaseStatNames.mind]: 10,
        },
        currentHP: 100,
        currentMP: 50,
        modifiers,
        pointModifiers: [],
        abilities: [],
    });

    it('renders nothing when character has no modifiers', () => {
        const { container } = render(<StatusIcons character={createCharacter()} />);
        expect(container.firstChild).toBeNull();
    });

    it('renders up and down arrows correctly compared to baseline', () => {
        const character = createCharacter([
            {
                id: 'mod-1',
                name: 'Defence Down',
                duration: 2,
                stat: BaseStatNames.defence,
                value: -5,
                type: DamageScaleMethod.FLAT,
            },
            {
                id: 'mod-2',
                name: 'Attack Up',
                duration: 2,
                stat: BaseStatNames.attack,
                value: 10,
                type: DamageScaleMethod.FLAT,
            },
        ]);

        render(<StatusIcons character={character} />);

        const attackUp = screen.getByAltText('attack up');
        const defenceDown = screen.getByAltText('defence down');

        expect(attackUp).toBeInTheDocument();
        expect(attackUp).toHaveAttribute(
            'src',
            'https://liamj.b-cdn.net/assets/images/dungeon_crawler/arrow_up_attack.png',
        );
        expect(defenceDown).toBeInTheDocument();
        expect(defenceDown).toHaveAttribute(
            'src',
            'https://liamj.b-cdn.net/assets/images/dungeon_crawler/arrow_down_defence.png',
        );
    });

    it('does not render an arrow if equipment buffs a stat but character has no dynamic modifiers', () => {
        const equipment: Equipment[] = [
            {
                id: 'eq-1',
                characterID: 'char-1',
                name: 'Shield',
                cost: 10,
                slot: EquipmentSlot.armour,
                modifiers: [
                    {
                        id: 'emod-1',
                        stat: BaseStatNames.defence,
                        value: 10,
                        type: DamageScaleMethod.FLAT,
                    },
                ],
            },
        ];

        const { container } = render(
            <StatusIcons character={createCharacter()} equipment={equipment} />,
        );
        expect(container.firstChild).toBeNull();
    });

    it('cycles the third icon every 2 seconds when more than 3 stats are modified', () => {
        const character = createCharacter([
            {
                id: 'm-hp',
                name: 'HP Up',
                duration: 2,
                stat: BaseStatNames.healthPoints,
                value: 20,
                type: DamageScaleMethod.FLAT,
            },
            {
                id: 'm-mp',
                name: 'MP Up',
                duration: 2,
                stat: BaseStatNames.magicPoints,
                value: 10,
                type: DamageScaleMethod.FLAT,
            },
            {
                id: 'm-atk',
                name: 'ATK Up',
                duration: 2,
                stat: BaseStatNames.attack,
                value: 5,
                type: DamageScaleMethod.FLAT,
            },
            {
                id: 'm-def',
                name: 'DEF Up',
                duration: 2,
                stat: BaseStatNames.defence,
                value: 5,
                type: DamageScaleMethod.FLAT,
            },
        ]);

        render(<StatusIcons character={character} />);

        // First two should always be healthPoints up and magicPoints up
        expect(screen.getByAltText('healthPoints up')).toBeInTheDocument();
        expect(screen.getByAltText('magicPoints up')).toBeInTheDocument();

        // Third should initially be attack up
        expect(screen.getByAltText('attack up')).toBeInTheDocument();
        expect(screen.queryByAltText('defence up')).not.toBeInTheDocument();

        // Advance 2 seconds
        act(() => {
            jest.advanceTimersByTime(2000);
        });

        // Now third icon should be defence up
        expect(screen.getByAltText('healthPoints up')).toBeInTheDocument();
        expect(screen.getByAltText('magicPoints up')).toBeInTheDocument();
        expect(screen.queryByAltText('attack up')).not.toBeInTheDocument();
        expect(screen.getByAltText('defence up')).toBeInTheDocument();

        // Advance another 2 seconds to loop back
        act(() => {
            jest.advanceTimersByTime(2000);
        });

        expect(screen.getByAltText('attack up')).toBeInTheDocument();
        expect(screen.queryByAltText('defence up')).not.toBeInTheDocument();
    });
});
