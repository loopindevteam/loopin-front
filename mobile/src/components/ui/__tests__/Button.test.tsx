import { fireEvent, render, screen } from '@testing-library/react-native';
import { Button } from '../Button';

describe('Button', () => {
  it('renderiza el label y dispara onPress', async () => {
    const onPress = jest.fn();
    await render(<Button onPress={onPress}>Ingresar</Button>);

    expect(screen.getByText('Ingresar')).toBeTruthy();

    await fireEvent.press(screen.getByText('Ingresar'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('no dispara onPress cuando está disabled', async () => {
    const onPress = jest.fn();
    await render(
      <Button onPress={onPress} disabled>
        Ingresar
      </Button>
    );

    await fireEvent.press(screen.getByText('Ingresar'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('muestra el spinner y no el label cuando loading', async () => {
    await render(
      <Button onPress={() => {}} loading>
        Ingresar
      </Button>
    );

    expect(screen.queryByText('Ingresar')).toBeNull();
  });
});
