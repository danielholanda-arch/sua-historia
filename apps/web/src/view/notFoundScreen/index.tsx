import { buildPath } from '@/utils/buildPath';
import { BackLink, Code, Container, Message } from './style';

export function NotFoundScreen() {
  return (
    <Container>
      <Code>404</Code>
      <Message>Este caminho ainda não existe neste mundo.</Message>
      <BackLink to={buildPath('home')}>Voltar ao início</BackLink>
    </Container>
  );
}
